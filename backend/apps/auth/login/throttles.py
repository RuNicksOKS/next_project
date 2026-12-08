# 로그인 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import AnonRateThrottle


# 코드적 해석: 요청 IP별로 login 범위의 요청 시각을 캐시에 기록해 초과 시 429 응답
# 기능적 설명: 비밀번호를 계속 바꿔 넣는 시도를 늦춤
class LoginThrottle(AnonRateThrottle):
    scope = 'login'
