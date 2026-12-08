# ASGI 서버 진입점
import os

from django.core.asgi import get_asgi_application

# 별도로 지정하지 않으면 운영 설정을 사용
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.prod')

application = get_asgi_application()
