# AI 채팅 API 라우팅 (config/urls.py에서 /api/ 아래에 연결)
from django.urls import path

from .chat import views as chat_views

# 기존 API와 같이 /api/test/... 경로 규칙을 따름
urlpatterns = [
    path('test/chat/', chat_views.chat, name='test-chat'),
]
