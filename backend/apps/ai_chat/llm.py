# Mac mini AI 서버(OpenAI 호환 API) 호출
# 주소, 토큰, 모델 이름은 config/settings/base.py의 AI_CHAT_* 설정(환경 변수)으로 관리
import json
import logging
import time
from http.client import HTTPException
from urllib import error, request

from django.conf import settings

logger = logging.getLogger(__name__)

CHAT_COMPLETIONS_PATH = '/v1/chat/completions'
# AI 서버가 비정상적으로 큰 응답을 보내도 계속 읽지 않도록 하는 한 응답의 최대 바이트
MAX_RESPONSE_BYTES = 4 * 1024 * 1024
# 스트리밍(SSE) 응답에서 내용이 담긴 줄의 앞부분과, 답변의 끝을 알리는 값
DATA_PREFIX = b'data:'
DONE_MARK = b'[DONE]'


class AiServerError(Exception):
    """기능적 설명: AI 서버에서 답변을 받지 못했음을 알리는 예외.

    코드적 해석: 연결 실패, 시간 초과, 오류 응답, 형식이 다른 응답, 중간에 끊긴 답변을 모두 이 하나로 묶어 호출한 쪽이 구분 없이 처리하게 한다.
    """


def _open_ai_server(ai_request):
    """기능적 설명: AI 서버로 요청을 보낸다.

    코드적 해석: AI_CHAT_HTTP_PROXY가 있으면 이 요청만 그 프록시를 거치고, 없으면 그대로 접속한다.

    Args:
        ai_request: 보낼 요청.

    Returns:
        AI 서버의 응답.
    """
    if not settings.AI_CHAT_HTTP_PROXY:
        return request.urlopen(ai_request, timeout=settings.AI_CHAT_TIMEOUT)

    proxy_handler = request.ProxyHandler({'http': settings.AI_CHAT_HTTP_PROXY})
    return request.build_opener(proxy_handler).open(ai_request, timeout=settings.AI_CHAT_TIMEOUT)


def _build_request(messages):
    """기능적 설명: AI 서버에 보낼 스트리밍 답변 요청을 만든다.

    코드적 해석: 설정의 서버 주소로 대화 내용을 JSON으로 담은 POST 요청을 만든다. 토큰이 설정되어 있으면 Authorization 헤더에 담는다.

    Args:
        messages: [{'role': 'user' 또는 'assistant', 'content': 글}] 형식의 대화 내용.

    Returns:
        보낼 요청.
    """
    payload = {
        'model': settings.AI_CHAT_MODEL,
        'messages': messages,
        'max_tokens': settings.AI_CHAT_MAX_TOKENS,
        'stream': True,
    }
    headers = {'Content-Type': 'application/json'}
    if settings.AI_CHAT_API_TOKEN:
        headers['Authorization'] = f'Bearer {settings.AI_CHAT_API_TOKEN}'

    return request.Request(
        settings.AI_CHAT_BASE_URL.rstrip('/') + CHAT_COMPLETIONS_PATH,
        data=json.dumps(payload).encode('utf-8'),
        headers=headers,
        method='POST',
    )


def _read_pieces(response):
    """기능적 설명: AI 서버의 스트리밍 응답에서 답변 조각을 차례로 꺼낸다.

    코드적 해석: 응답을 한 줄씩 읽는다. 전체 시간이나 크기 상한을 넘으면 중단한다. 'data:' 줄이면 JSON에서 새로 만들어진 글을 꺼내고,
    그 밖의 줄(연결 유지 신호 등)은 빈 글로 알린다. 끝 표시([DONE] 또는 finish_reason)를 받으면 마치고, 끝 표시 없이 끊기면 실패로 처리한다.

    Args:
        response: 열려 있는 AI 서버 응답.

    Yields:
        답변에 이어 붙일 글. 글 없이 신호만 온 경우 빈 문자열.

    Raises:
        AiServerError: 상한을 넘었거나 답변이 끝나기 전에 연결이 닫힌 경우.
    """
    deadline = time.monotonic() + settings.AI_CHAT_MAX_SECONDS
    received_bytes = 0
    is_finished = False

    while True:
        line = response.readline(MAX_RESPONSE_BYTES)
        if not line:
            break

        received_bytes += len(line)
        if received_bytes > MAX_RESPONSE_BYTES or time.monotonic() > deadline:
            raise AiServerError('AI server reply exceeded the limit')

        if not line.startswith(DATA_PREFIX):
            yield ''
            continue

        data = line[len(DATA_PREFIX):].strip()
        if data == DONE_MARK:
            is_finished = True
            break

        choices = json.loads(data)['choices']
        # 사용량만 담긴 조각처럼 choices가 비어 있을 수 있음
        if not choices:
            yield ''
            continue

        if choices[0].get('finish_reason'):
            is_finished = True
        yield choices[0].get('delta', {}).get('content') or ''

    if not is_finished:
        raise AiServerError('AI server closed the connection before finishing')


def stream_reply(messages):
    """기능적 설명: 대화 내용을 AI 서버에 보내 답변을 만들어지는 대로 받아온다.

    코드적 해석: 서버에 연결되면 먼저 빈 글을 한 번 내보내 연결 성공을 알리고, 이어서 답변 조각을 차례로 내보낸다.
    AI_CHAT_TIMEOUT초 동안 아무것도 오지 않으면 중단한다. 서버 주소가 없거나, 연결 실패, 시간 초과, 오류 응답, 형식이 다른 응답,
    중간에 끊긴 답변, 빈 답변은 모두 AiServerError로 바꾼다. 로그에는 오류 종류만 남기고 대화 내용과 토큰은 남기지 않는다.

    Args:
        messages: [{'role': 'user' 또는 'assistant', 'content': 글}] 형식의 대화 내용.

    Yields:
        답변에 이어 붙일 글. 글 없이 신호만 온 경우 빈 문자열.

    Raises:
        AiServerError: 답변을 끝까지 받지 못한 경우.
    """
    if not settings.AI_CHAT_BASE_URL:
        logger.error('AI_CHAT_BASE_URL is not configured')
        raise AiServerError('AI server address is not configured')

    has_content = False
    try:
        with _open_ai_server(_build_request(messages)) as response:
            yield ''
            for piece in _read_pieces(response):
                if piece.strip():
                    has_content = True
                yield piece
    except error.HTTPError as exc:
        logger.warning('AI server returned HTTP %s', exc.code)
        raise AiServerError('AI server returned an error response') from exc
    # 연결 실패와 시간 초과(OSError), 중간에 끊긴 전송(HTTPException), 형식이 다른 응답(JSON 해석, 키와 타입 오류)
    except (OSError, HTTPException, ValueError, KeyError, IndexError, TypeError, AttributeError) as exc:
        logger.warning('AI server request failed: %s', type(exc).__name__)
        raise AiServerError('AI server request failed') from exc
    except AiServerError as exc:
        logger.warning('%s', exc)
        raise

    if not has_content:
        logger.warning('AI server returned an empty reply')
        raise AiServerError('AI server returned an empty reply')
