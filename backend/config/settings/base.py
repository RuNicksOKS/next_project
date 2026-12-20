# 모든 환경에서 공통으로 사용하는 Django 설정
# 환경별 설정(dev, stg, prod)이 이 파일을 불러와 값을 추가함

from pathlib import Path
from decouple import config
import dj_database_url

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent.parent


ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='localhost,127.0.0.1').split(',')


# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'apps.auth',
    'apps.feed',
    'apps.ai_chat',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'


# Database
# https://docs.djangoproject.com/en/5.2/ref/settings/#databases

DATABASES = {
    'default': dj_database_url.parse(
        config('DATABASE_URL', default='sqlite:///db.sqlite3')
    )
}


# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'UTC'

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.2/howto/static-files/

STATIC_URL = 'static/'

# 회원이 올린 파일(프로필 사진)의 주소와 저장 폴더
# 배포 환경에서 S3 같은 저장소를 쓰려면 환경별 설정에서 STORAGES를 지정
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# Default primary key field type
# https://docs.djangoproject.com/en/5.2/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# Django REST Framework 설정
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
    # 요청 IP별 허용 횟수 (각 API의 throttles.py에서 이름으로 참조)
    'DEFAULT_THROTTLE_RATES': {
        'password_reset_lookup': '10/hour',
        'password_reset_request': '5/hour',
        'verification_email': '5/hour',
        'login': '5/min',
        'guest_login': '10/min',
        'profile_image': '20/hour',
        'profile_nickname': '20/hour',
        'post_create': '30/hour',
        'post_modify': '60/hour',
        'follow': '60/hour',
        'chat': '20/min',
        # 게스트의 AI 채팅: 게스트 세션별 제한과 모든 게스트를 합친 제한
        'guest_chat': '5/min',
        'guest_chat_total': '60/hour',
    },
    # 클라이언트가 X-Forwarded-For를 바꿔 제한을 피하지 못하도록 접속 IP만 사용
    # nginx 같은 프록시를 앞에 두면 프록시 개수에 맞게 변경해야 함
    'NUM_PROXIES': 0,
}

# CORS 설정
CORS_ALLOWED_ORIGINS = config(
    'CORS_ALLOWED_ORIGINS', 
    default='http://localhost:3000,http://127.0.0.1:3000'
).split(',')

CORS_ALLOW_CREDENTIALS = True

# CSRF 검사에서 프론트엔드 출처의 요청을 허용 (CORS 허용 목록과 동일)
CSRF_TRUSTED_ORIGINS = CORS_ALLOWED_ORIGINS

# 로그인 세션: 브라우저를 닫아도 로그인 시점부터 2주 동안 유지
SESSION_COOKIE_AGE = 60 * 60 * 24 * 14
SESSION_EXPIRE_AT_BROWSER_CLOSE = False
# 게스트 세션은 게스트로 들어온 시점부터 하루 동안 유지
GUEST_SESSION_AGE = 60 * 60 * 24
# 화면 스크립트에서 세션 쿠키를 읽지 못하게 하고, 다른 사이트에서 보낸 요청에는 쿠키를 싣지 않음
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'

# 이메일 설정: 모든 환경에서 SMTP로 실제 전송 (계정 정보는 환경 변수로 지정, 항목은 env.example 참고)
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = config('EMAIL_HOST', default='smtp.gmail.com')
EMAIL_PORT = config('EMAIL_PORT', default=587, cast=int)
EMAIL_USE_TLS = config('EMAIL_USE_TLS', default=True, cast=bool)
EMAIL_HOST_USER = config('EMAIL_HOST_USER', default='')
EMAIL_HOST_PASSWORD = config('EMAIL_HOST_PASSWORD', default='')
# 메일 서버가 응답하지 않을 때 요청이 계속 대기하지 않도록 제한하는 시간(초)
EMAIL_TIMEOUT = config('EMAIL_TIMEOUT', default=10, cast=int)

DEFAULT_FROM_EMAIL = config('DEFAULT_FROM_EMAIL', default='noreply@next.com')

# 프론트엔드 URL 설정
FRONTEND_URL = config('FRONTEND_URL', default='http://localhost:3000')

# AI 채팅: Mac mini의 AI 서버(OpenAI 호환 API) 연결 설정 (항목은 env.example 참고)
# 서버 주소가 비어 있으면 AI 채팅은 답변을 받지 못한 것으로 처리
AI_CHAT_BASE_URL = config('AI_CHAT_BASE_URL', default='')
# AI 서버가 토큰을 확인할 때 쓰는 값 (Authorization: Bearer로 전송, 비어 있으면 보내지 않음)
AI_CHAT_API_TOKEN = config('AI_CHAT_API_TOKEN', default='')
AI_CHAT_MODEL = config('AI_CHAT_MODEL', default='default_model')
# AI 요청만 거쳐 갈 HTTP 프록시 (Cloud Run의 Tailscale: http://localhost:1055). 비어 있으면 직접 접속
AI_CHAT_HTTP_PROXY = config('AI_CHAT_HTTP_PROXY', default='')
# AI 서버에서 아무것도 오지 않을 때 기다리는 최대 시간(초), 답변 전체의 최대 시간(초), 최대 답변 길이(토큰)
AI_CHAT_TIMEOUT = config('AI_CHAT_TIMEOUT', default=60, cast=int)
AI_CHAT_MAX_SECONDS = config('AI_CHAT_MAX_SECONDS', default=240, cast=int)
AI_CHAT_MAX_TOKENS = config('AI_CHAT_MAX_TOKENS', default=2048, cast=int)
# AI 서버에 동시에 보낼 요청 수와, 자리가 날 때까지 기다려 주는 시간(초)
AI_CHAT_MAX_CONCURRENT = config('AI_CHAT_MAX_CONCURRENT', default=1, cast=int)
AI_CHAT_QUEUE_WAIT_SECONDS = config('AI_CHAT_QUEUE_WAIT_SECONDS', default=30, cast=int)
