# 스테이징 환경 설정
from .base import *

# SECRET_KEY는 반드시 환경 변수로 지정해야 하며, 없으면 서버가 시작되지 않음
SECRET_KEY = config('SECRET_KEY')

DEBUG = False

# 로그인 세션과 CSRF 쿠키는 HTTPS로만 전송
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
