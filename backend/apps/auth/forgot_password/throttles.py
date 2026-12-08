# 비밀번호 찾기 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import AnonRateThrottle


# 코드적 해석: 요청 IP별로 password_reset_lookup 범위의 요청 시각을 캐시에 기록해 초과 시 429 응답
# 기능적 설명: 번호를 바꿔 가며 가입 정보를 수집하는 시도를 늦춤
class AccountLookupThrottle(AnonRateThrottle):
    scope = 'password_reset_lookup'


# 코드적 해석: 요청 IP별로 password_reset_request 범위의 요청 시각을 캐시에 기록해 초과 시 429 응답
# 기능적 설명: 재설정 메일을 반복해서 보내는 시도 제한
class ResetLinkThrottle(AnonRateThrottle):
    scope = 'password_reset_request'
