# Mac mini AI 서버(OpenAI 호환 API) 호출
# 주소, 토큰, 모델 이름은 config/settings/base.py의 AI_CHAT_* 설정(환경 변수)으로 관리
import json
import logging
from urllib import error, request

from django.conf import settings

logger = logging.getLogger(__name__)

CHAT_COMPLETIONS_PATH = '/v1/chat/completions'
# AI 서버가 비정상적으로 큰 응답을 보내도 메모리를 다 쓰지 않도록 읽는 최대 바이트
MAX_RESPONSE_BYTES = 1024 * 1024


class AiServerError(Exception):
    """기능적 설명: AI 서버에서 답변을 받지 못했음을 알리는 예외.

    코드적 해석: 연결 실패, 시간 초과, 오류 응답, 형식이 다른 응답을 모두 이 하나로 묶어 호출한 쪽이 구분 없이 처리하게 한다.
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


def request_reply(messages):
    """기능적 설명: 대화 내용을 AI 서버에 보내 답변을 한 번에 받아온다.

    코드적 해석: 설정의 서버 주소로 대화 내용을 JSON으로 보낸다. 토큰이 설정되어 있으면 Authorization 헤더에 담는다.
    응답에서 답변 글만 꺼내 앞뒤 공백을 지워 반환한다. 서버 주소가 없거나, 연결과 시간 초과, 오류 응답, 형식이 다른 응답, 빈 답변은
    모두 AiServerError로 바꾼다. 로그에는 오류 종류만 남기고 대화 내용과 토큰은 남기지 않는다.

    Args:
        messages: [{'role': 'user' 또는 'assistant', 'content': 글}] 형식의 대화 내용.

    Returns:
        AI 답변 글.

    Raises:
        AiServerError: 답변을 받지 못한 경우.
    """
    if not settings.AI_CHAT_BASE_URL:
        logger.error('AI_CHAT_BASE_URL is not configured')
        raise AiServerError('AI server address is not configured')

    payload = {
        'model': settings.AI_CHAT_MODEL,
        'messages': messages,
        'max_tokens': settings.AI_CHAT_MAX_TOKENS,
        'stream': False,
    }
    headers = {'Content-Type': 'application/json'}
    if settings.AI_CHAT_API_TOKEN:
        headers['Authorization'] = f'Bearer {settings.AI_CHAT_API_TOKEN}'

    ai_request = request.Request(
        settings.AI_CHAT_BASE_URL.rstrip('/') + CHAT_COMPLETIONS_PATH,
        data=json.dumps(payload).encode('utf-8'),
        headers=headers,
        method='POST',
    )

    try:
        with _open_ai_server(ai_request) as response:
            body = json.loads(response.read(MAX_RESPONSE_BYTES))
        reply = body['choices'][0]['message']['content'].strip()
    except error.HTTPError as exc:
        logger.warning('AI server returned HTTP %s', exc.code)
        raise AiServerError('AI server returned an error response') from exc
    # 연결 실패와 시간 초과(OSError), 형식이 다른 응답(JSON 해석, 키와 타입 오류)
    except (OSError, ValueError, KeyError, IndexError, TypeError, AttributeError) as exc:
        logger.warning('AI server request failed: %s', type(exc).__name__)
        raise AiServerError('AI server request failed') from exc

    if not reply:
        logger.warning('AI server returned an empty reply')
        raise AiServerError('AI server returned an empty reply')

    return reply
