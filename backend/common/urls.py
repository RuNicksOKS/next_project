# 공통 API 라우팅 (config/urls.py에서 /api/ 아래에 연결)
from django.urls import path

from . import health

urlpatterns = [
    path('test/hello/', health.hello, name='test-hello'),
    path('test/health/', health.health, name='test-health'),
]
