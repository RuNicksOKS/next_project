# 회원가입 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import AnonRateThrottle


class VerificationEmailThrottle(AnonRateThrottle):
    """기능적 설명: 인증번호 메일을 임의의 주소로 반복해서 보내는 악용을 제한한다.

    코드적 해석: 요청 IP별로 verification_email 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    """

    scope = 'verification_email'
