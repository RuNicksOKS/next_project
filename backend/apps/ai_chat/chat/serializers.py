# AI 채팅 요청의 입력 검사와 대화 내용 정리

# 메시지 하나의 최대 글자 수 (프론트엔드 입력창 제한과 같음)
MAX_MESSAGE_LENGTH = 4000
# 한 요청에서 받아들이는 최대 메시지 수 (과도하게 큰 요청 차단)
MAX_RECEIVED_MESSAGES = 100
# AI에게 실제로 전달하는 최근 메시지 수와 글자 수 상한 (AI의 처리 가능한 길이를 넘지 않도록 함)
MAX_HISTORY_MESSAGES = 20
MAX_HISTORY_CHARS = 12000
ALLOWED_ROLES = ('user', 'assistant')


def _trim_history(messages):
    """기능적 설명: 대화가 길면 오래된 메시지를 버려 AI가 처리할 수 있는 길이로 줄인다.

    코드적 해석: 최근 메시지부터 거꾸로 담되, 메시지 수와 전체 글자 수 상한을 넘으면 멈춘다. 가장 마지막 메시지는 항상 포함한다.
    앞쪽이 AI의 답변으로 시작하면 질문 없는 답변이 남지 않도록 그 메시지를 제거해 회원 메시지로 시작하게 한다.

    Args:
        messages: 검사를 마친 전체 대화 내용 (마지막은 회원 메시지).

    Returns:
        오래된 부분을 버린 대화 내용.
    """
    selected = []
    total_chars = 0
    for message in reversed(messages[-MAX_HISTORY_MESSAGES:]):
        if selected and total_chars + len(message['content']) > MAX_HISTORY_CHARS:
            break
        selected.append(message)
        total_chars += len(message['content'])
    selected.reverse()

    while selected[0]['role'] != 'user':
        selected.pop(0)

    return selected


def validate_chat_messages(data):
    """기능적 설명: 채팅 요청의 대화 내용을 검사하고 AI에게 보낼 형태로 정리한다.

    코드적 해석: messages가 비어 있지 않은 목록인지, 각 항목이 허용된 보낸 쪽(user, assistant)과 공백이 아닌 글을 가졌는지,
    글이 최대 길이 이내인지, 마지막 메시지가 회원 메시지인지 차례로 확인해 첫 번째 오류 코드를 반환한다.
    모두 통과하면 앞뒤 공백을 지우고 오래된 부분을 줄인 대화 내용을 반환한다.

    Args:
        data: 요청 본문.

    Returns:
        (대화 내용, 오류 코드) 튜플. 성공이면 오류 코드는 None이고, 실패이면 대화 내용이 None이다.
        오류 코드는 invalid_messages, message_too_long 중 하나이다.
    """
    raw_messages = data.get('messages') if isinstance(data, dict) else None
    if not isinstance(raw_messages, list) or not 0 < len(raw_messages) <= MAX_RECEIVED_MESSAGES:
        return None, 'invalid_messages'

    messages = []
    for raw in raw_messages:
        if not isinstance(raw, dict) or raw.get('role') not in ALLOWED_ROLES:
            return None, 'invalid_messages'
        content = raw.get('content')
        if not isinstance(content, str) or not content.strip():
            return None, 'invalid_messages'
        content = content.strip()
        if len(content) > MAX_MESSAGE_LENGTH:
            return None, 'message_too_long'
        messages.append({'role': raw['role'], 'content': content})

    if messages[-1]['role'] != 'user':
        return None, 'invalid_messages'

    return _trim_history(messages), None
