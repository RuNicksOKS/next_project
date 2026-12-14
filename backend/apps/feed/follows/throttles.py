# 팔로우 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import UserRateThrottle


class FollowThrottle(UserRateThrottle):
    """기능적 설명: 팔로우와 언팔로우를 반복하는 시도를 제한한다.

    코드적 해석: 로그인한 회원별로 follow 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    """

    scope = 'follow'
