# AI 채팅 API
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.auth.session import MemberSessionAuthentication

from ..concurrency import MemberBusyError, ServerBusyError, reserve_ai_turn
from ..llm import AiServerError, request_reply
from .serializers import MAX_MESSAGE_LENGTH, validate_chat_messages
from .throttles import ChatThrottle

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


@api_view(['POST'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@throttle_classes([ChatThrottle])
def chat(request):
    """기능적 설명: 로그인한 회원이 현재 대화 내용을 보내 AI의 답변을 한 번에 받는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원만 사용할 수 있다. 대화 내용은 서버에 저장하지 않고 요청에 담긴 것만 사용한다.
    대화 내용을 검사한 뒤 AI 서버 사용 차례를 확보하고 답변을 요청한다. 같은 회원의 이전 요청이 처리 중이면 409,
    대기 시간 안에 차례가 나지 않으면 503, AI 서버에서 답변을 받지 못하면 502를 반환한다.

    Args:
        request: JSON 형식의 messages([{role, content}], 마지막은 user)를 담은 POST 요청.

    Returns:
        성공 시 200과 reply(마크다운 형식의 답변), 입력 오류 시 400, 그 외 위의 오류 응답.
    """
    messages, error_code = validate_chat_messages(request.data)
    if error_code:
        return _error_response(error_code, status.HTTP_400_BAD_REQUEST)

    try:
        with reserve_ai_turn(request.user.pk):
            reply = request_reply(messages)
    except MemberBusyError:
        return _error_response('chat_in_progress', status.HTTP_409_CONFLICT)
    except ServerBusyError:
        return _error_response('ai_busy', status.HTTP_503_SERVICE_UNAVAILABLE)
    except AiServerError:
        return _error_response('ai_unavailable', status.HTTP_502_BAD_GATEWAY)

    return Response({'success': True, 'reply': reply})
