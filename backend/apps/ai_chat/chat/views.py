# AI 채팅 API
import json
from contextlib import closing

from django.conf import settings
from django.http import StreamingHttpResponse
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.response import Response

from apps.auth.session import (
    Guest,
    IsMemberOrGuest,
    MemberOrGuestSessionAuthentication,
)

from ..concurrency import MemberBusyError, ServerBusyError, reserve_ai_turn
from ..llm import AiServerError, stream_reply
from .serializers import MAX_MESSAGE_LENGTH, validate_chat_messages
from .throttles import ChatThrottle, GuestChatThrottle

ERROR_MESSAGES = {
    'invalid_messages': '대화 내용이 올바르지 않습니다.',
    'message_too_long': f'메시지는 {MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.',
    'chat_in_progress': '이전 답변을 작성하는 중입니다. 잠시 후 다시 시도해 주세요.',
    'ai_busy': '지금 사용자가 많아 답변할 수 없습니다. 잠시 후 다시 시도해 주세요.',
    'ai_unavailable': '답변을 받지 못했습니다. 잠시 후 다시 시도해 주세요.',
}


def _error_response(code, http_status):
    """기능적 설명: AI 채팅 실패를 오류 응답으로 만든다.

    코드적 해석: 오류 코드와 그에 맞는 안내 문구를 담아 지정한 상태 코드로 반환한다.

    Args:
        code: ERROR_MESSAGES에 있는 오류 코드.
        http_status: 응답 상태 코드.

    Returns:
        오류 응답.
    """
    return Response({
        'success': False,
        'code': code,
        'error': ERROR_MESSAGES[code],
    }, status=http_status)


def _event_line(event):
    """기능적 설명: 스트리밍 응답의 이벤트 한 줄을 만든다.

    코드적 해석: 이벤트를 JSON으로 바꾸고 끝에 줄바꿈을 붙인다.

    Args:
        event: 이벤트 내용.

    Returns:
        한 줄의 문자열.
    """
    return json.dumps(event, ensure_ascii=False) + '\n'


def _reply_events(member_id, wait_seconds, messages):
    """기능적 설명: AI 서버 사용 차례를 잡고 답변을 이벤트 줄로 내보낸다.

    코드적 해석: 차례를 확보하고 AI 서버에 연결되면 None을 한 번 내보낸다. 그전의 실패는 예외로 전달해 오류 응답이 되게 한다.
    이후 답변 조각은 delta, 끝은 done, 도중의 실패는 error 이벤트로 내보낸다. 글 없이 신호만 오면 빈 줄을 보내 연결을 유지한다.
    끝나거나 실패하거나 사용자가 연결을 끊어 닫히면 AI 서버 연결을 닫고 차례를 돌려준다.

    Args:
        member_id: 요청한 회원 번호 또는 게스트 구분 값.
        wait_seconds: 처리 자리가 날 때까지 기다리는 최대 시간(초).
        messages: AI에게 보낼 대화 내용.

    Yields:
        처음에는 None, 이후에는 응답 본문에 쓸 문자열.

    Raises:
        MemberBusyError: 같은 회원의 이전 요청이 처리 중인 경우.
        ServerBusyError: 대기 시간 안에 자리를 얻지 못한 경우.
        AiServerError: AI 서버에 연결하지 못한 경우.
    """
    with reserve_ai_turn(member_id, wait_seconds), closing(stream_reply(messages)) as pieces:
        next(pieces)
        yield None

        try:
            for piece in pieces:
                if piece:
                    yield _event_line({'type': 'delta', 'text': piece})
                else:
                    yield '\n'
        except AiServerError:
            yield _event_line({'type': 'error', 'code': 'ai_unavailable'})
        else:
            yield _event_line({'type': 'done'})


@api_view(['POST'])
@authentication_classes([MemberOrGuestSessionAuthentication])
@permission_classes([IsMemberOrGuest])
@throttle_classes([ChatThrottle, GuestChatThrottle])
def chat(request):
    """기능적 설명: 회원 또는 게스트가 현재 대화 내용을 보내 AI의 답변을 만들어지는 대로 받는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원과 게스트만 사용할 수 있다. 대화 내용은 서버에 저장하지 않고 요청에 담긴 것만 사용한다.
    대화 내용을 검사한 뒤 AI 서버 사용 차례를 확보하고 연결한다. 게스트는 회원의 순서를 밀지 않도록
    자리가 없으면 기다리지 않는다. 같은 요청자의 이전 요청이 처리 중이면 409, 대기 시간 안에 차례가 나지 않으면 503, AI 서버에 연결하지 못하면 502를 반환한다.
    연결되면 답변을 한 줄에 이벤트 하나씩(NDJSON) 스트리밍한다.

    Args:
        request: JSON 형식의 messages([{role, content}], 마지막은 user)를 담은 POST 요청.

    Returns:
        성공 시 200의 스트리밍 응답, 입력 오류 시 400, 그 외 위의 오류 응답.
    """
    messages, error_code = validate_chat_messages(request.data)
    if error_code:
        return _error_response(error_code, status.HTTP_400_BAD_REQUEST)

    if isinstance(request.user, Guest):
        wait_seconds = 0
    else:
        wait_seconds = settings.AI_CHAT_QUEUE_WAIT_SECONDS

    events = _reply_events(request.user.pk, wait_seconds, messages)
    try:
        # 차례 확보와 AI 서버 연결까지 실행해, 시작 전의 실패는 상태 코드로 알림
        next(events)
    except MemberBusyError:
        return _error_response('chat_in_progress', status.HTTP_409_CONFLICT)
    except ServerBusyError:
        return _error_response('ai_busy', status.HTTP_503_SERVICE_UNAVAILABLE)
    except AiServerError:
        return _error_response('ai_unavailable', status.HTTP_502_BAD_GATEWAY)

    response = StreamingHttpResponse(events, content_type='application/x-ndjson; charset=utf-8')
    # 중간의 서버가 답변을 모아 두거나 압축하지 않고 바로 전달하도록 함
    response['Cache-Control'] = 'no-cache, no-transform'
    response['X-Accel-Buffering'] = 'no'
    return response
