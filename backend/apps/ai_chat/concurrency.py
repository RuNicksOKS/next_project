# AI 서버 동시 처리 제어
# AI 서버는 한 번에 처리할 수 있는 양이 적으므로, 전체 동시 처리 수와 요청자(회원 또는 게스트)별 동시 요청 수를 제한한다.
# 두 제한 모두 서버 프로세스 안에서만 동작한다. 프로세스를 여러 개 띄우면 프로세스마다 따로 적용되므로 그때는 공유 저장소로 바꿔야 한다.
import threading
from contextlib import contextmanager

from django.conf import settings
from django.core.cache import cache

# AI 서버에 동시에 보낼 수 있는 요청 수만큼 자리를 가진 신호기
_slots = threading.BoundedSemaphore(settings.AI_CHAT_MAX_CONCURRENT)

# 회원별 처리 중 표시가 남아 사라지지 않는 일을 막기 위해, 응답 대기 시간에 여유를 더한 시간 뒤 자동 삭제
MEMBER_LOCK_MARGIN_SECONDS = 10


class MemberBusyError(Exception):
    """기능적 설명: 같은 회원의 이전 요청이 아직 처리 중임을 알리는 예외.

    코드적 해석: reserve_ai_turn이 회원의 처리 중 표시를 이미 발견했을 때 내며, 호출한 쪽은 이를 409 응답으로 바꾼다.
    """


class ServerBusyError(Exception):
    """기능적 설명: 대기 시간 안에 AI 서버 처리 자리가 나지 않았음을 알리는 예외.

    코드적 해석: reserve_ai_turn이 설정한 대기 시간이 지나도 자리를 얻지 못했을 때 내며, 호출한 쪽은 이를 503 응답으로 바꾼다.
    """


def member_lock_key(member_id):
    """기능적 설명: 회원의 처리 중 표시를 저장하는 캐시 키를 만든다.

    코드적 해석: 회원 번호(게스트는 게스트 구분 값)를 이름에 붙여 요청자마다 다른 키를 반환한다.

    Args:
        member_id: 회원 번호 또는 게스트 구분 값.

    Returns:
        캐시 키 문자열.
    """
    return f'ai_chat_active:{member_id}'


@contextmanager
def reserve_ai_turn(member_id, wait_seconds):
    """기능적 설명: 회원이 AI 서버를 사용할 차례를 확보한다. with 블록이 끝나면 자리를 돌려준다.

    코드적 해석: 먼저 회원의 처리 중 표시를 남겨 같은 회원의 동시 요청을 막는다. 이미 표시가 있으면 MemberBusyError를 낸다.
    그다음 전달받은 대기 시간 동안(0이면 기다리지 않고) AI 서버 처리 자리가 나기를 기다리고, 시간이 지나도 나지 않으면 ServerBusyError를 낸다.
    자리를 얻으면 블록을 실행하고, 끝나면(오류가 나도) 자리와 처리 중 표시를 모두 돌려준다.

    Args:
        member_id: 요청한 회원 번호 또는 게스트 구분 값.
        wait_seconds: 처리 자리가 날 때까지 기다리는 최대 시간(초).

    Raises:
        MemberBusyError: 같은 회원의 이전 요청이 처리 중인 경우.
        ServerBusyError: 대기 시간 안에 자리를 얻지 못한 경우.
    """
    lock_key = member_lock_key(member_id)
    lock_seconds = (
        settings.AI_CHAT_MAX_SECONDS + settings.AI_CHAT_TIMEOUT
        + settings.AI_CHAT_QUEUE_WAIT_SECONDS + MEMBER_LOCK_MARGIN_SECONDS
    )
    # add는 키가 없을 때만 저장하므로, 동시에 두 요청이 와도 하나만 통과
    if not cache.add(lock_key, True, timeout=lock_seconds):
        raise MemberBusyError

    try:
        if not _slots.acquire(timeout=wait_seconds):
            raise ServerBusyError
        try:
            yield
        finally:
            _slots.release()
    finally:
        cache.delete(lock_key)
