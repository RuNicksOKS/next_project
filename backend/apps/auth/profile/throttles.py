# 프로필 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import UserRateThrottle


class ProfileImageThrottle(UserRateThrottle):
    """기능적 설명: 이미지 변환과 파일 저장을 반복시켜 서버에 부담을 주는 시도를 제한한다.

    코드적 해석: 로그인한 회원별로 profile_image 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    """

    scope = 'profile_image'


class ProfileNicknameThrottle(UserRateThrottle):
    """기능적 설명: 닉네임을 반복해서 바꾸는 시도를 제한한다.

    코드적 해석: 로그인한 회원별로 profile_nickname 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    """

    scope = 'profile_nickname'
