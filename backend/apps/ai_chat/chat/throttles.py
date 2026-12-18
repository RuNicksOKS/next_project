# AI 채팅 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import BaseThrottle, SimpleRateThrottle, UserRateThrottle

from apps.auth.session import Guest


class ChatThrottle(UserRateThrottle):
    """기능적 설명: AI 서버 자원을 독점하는 반복 요청을 제한한다.

    코드적 해석: 로그인한 회원별로 chat 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    게스트는 GuestChatThrottle이 따로 제한하므로 여기서는 세지 않는다.
    """

    scope = 'chat'

    def get_cache_key(self, request, view):
        """기능적 설명: 요청 횟수를 기록할 캐시 키를 정한다.

        코드적 해석: 게스트면 None을 반환해 제한에서 제외하고, 회원이면 DRF의 회원별 키를 반환한다.

        Args:
            request: DRF 요청.
            view: 호출된 API.

        Returns:
            캐시 키 문자열 또는 None.
        """
        if isinstance(request.user, Guest):
            return None
        return super().get_cache_key(request, view)


class _GuestSessionChatThrottle(SimpleRateThrottle):
    """기능적 설명: 게스트 한 명의 AI 채팅 요청 횟수를 제한한다.

    코드적 해석: 게스트 세션별로 guest_chat 범위의 요청 시각을 캐시에 기록한다.
    """

    scope = 'guest_chat'

    def get_cache_key(self, request, view):
        """기능적 설명: 게스트 세션별 캐시 키를 만든다.

        코드적 해석: 게스트를 구분하는 값을 붙여 키를 반환한다.

        Args:
            request: 게스트의 요청.
            view: 호출된 API.

        Returns:
            캐시 키 문자열.
        """
        return self.cache_format % {'scope': self.scope, 'ident': request.user.pk}


class _GuestTotalChatThrottle(SimpleRateThrottle):
    """기능적 설명: 모든 게스트를 합친 AI 채팅 요청 횟수를 제한한다.

    코드적 해석: 게스트 세션을 새로 받아 제한을 피하지 못하도록, 모든 게스트의 요청 시각을 한곳에 기록한다.
    """

    scope = 'guest_chat_total'

    def get_cache_key(self, request, view):
        """기능적 설명: 모든 게스트가 함께 쓰는 캐시 키를 만든다.

        코드적 해석: 요청자와 관계없이 같은 키를 반환한다.

        Args:
            request: 게스트의 요청.
            view: 호출된 API.

        Returns:
            캐시 키 문자열.
        """
        return self.cache_format % {'scope': self.scope, 'ident': 'all'}


class GuestChatThrottle(BaseThrottle):
    """기능적 설명: 게스트의 AI 채팅 요청을 개인 제한, 전체 합산 제한 순서로 검사한다.

    코드적 해석: DRF는 제한 클래스를 모두 실행하므로 두 제한을 따로 지정하면, 개인 제한에 걸려 거절된 요청도
    전체 횟수를 소모한다. 이를 막기 위해 개인 제한을 통과한 요청만 전체 횟수에 기록한다.
    """

    def allow_request(self, request, view):
        """기능적 설명: 요청을 허용할지 판단한다.

        코드적 해석: 게스트가 아니면 바로 허용한다. 게스트면 두 제한을 차례로 검사해 처음 걸리는 곳에서 거절한다.

        Args:
            request: DRF 요청.
            view: 호출된 API.

        Returns:
            허용 여부.
        """
        if not isinstance(request.user, Guest):
            return True

        for throttle in (_GuestSessionChatThrottle(), _GuestTotalChatThrottle()):
            if not throttle.allow_request(request, view):
                self.blocked_throttle = throttle
                return False
        return True

    def wait(self):
        """기능적 설명: 다시 요청할 수 있을 때까지 남은 시간을 알려준다.

        코드적 해석: 요청을 거절한 제한의 남은 시간을 반환한다.

        Returns:
            남은 시간(초) 또는 None.
        """
        return self.blocked_throttle.wait()
