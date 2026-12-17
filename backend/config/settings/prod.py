# 운영 환경 설정
from .base import *

# SECRET_KEY는 반드시 환경 변수로 지정해야 하며, 없으면 서버가 시작되지 않음
SECRET_KEY = config('SECRET_KEY')

DEBUG = False

# 로그인 세션과 CSRF 쿠키는 HTTPS로만 전송
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

# Cloud Run이 HTTPS를 처리하고 컨테이너에는 HTTP로 전달하므로, 원래 요청이 HTTPS인지 헤더로 판단
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

# 관리자 화면의 정적 파일을 Django가 직접 제공
MIDDLEWARE.insert(
    MIDDLEWARE.index('django.middleware.security.SecurityMiddleware') + 1,
    'whitenoise.middleware.WhiteNoiseMiddleware',
)
STATIC_ROOT = BASE_DIR / 'staticfiles'

# 업로드 파일은 Supabase Storage(S3 호환)에 저장. 컨테이너에 저장한 파일은 인스턴스가 바뀌면 사라짐
STORAGES = {
    'default': {
        'BACKEND': 'storages.backends.s3.S3Storage',
        'OPTIONS': {
            'endpoint_url': config('STORAGE_ENDPOINT_URL'),
            'access_key': config('STORAGE_ACCESS_KEY'),
            'secret_key': config('STORAGE_SECRET_KEY'),
            'bucket_name': config('STORAGE_BUCKET'),
            'region_name': config('STORAGE_REGION', default='ap-northeast-1'),
            # 공개 버킷의 주소 (예: <프로젝트>.supabase.co/storage/v1/object/public/<버킷>)
            'custom_domain': config('STORAGE_PUBLIC_DOMAIN'),
            'querystring_auth': False,
        },
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
    },
}

# 요청 횟수 제한과 AI 채팅 중복 요청 확인을 인스턴스가 함께 쓰도록 DB에 기록
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.db.DatabaseCache',
        'LOCATION': 'django_cache',
    },
}

# 요청 횟수 제한에 쓰는 접속 IP를 판단할 때의 프록시 단계 수. 배포 후 실제 헤더를 확인해 지정
REST_FRAMEWORK = {**REST_FRAMEWORK, 'NUM_PROXIES': config('NUM_PROXIES', default=0, cast=int)}
