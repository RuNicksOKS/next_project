# 로그인 API와 게스트 로그인 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import AnonRateThrottle


class LoginThrottle(AnonRateThrottle):
    """기능적 설명: 비밀번호를 계속 바꿔 넣는 로그인 시도를 늦춘다.

    코드적 해석: 요청 IP별로 login 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    """

    scope = 'login'


class GuestLoginThrottle(AnonRateThrottle):
    """기능적 설명: 게스트 세션을 반복해서 만드는 요청을 제한한다.

    코드적 해석: 요청 IP별로 guest_login 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    """

    scope = 'guest_login'
