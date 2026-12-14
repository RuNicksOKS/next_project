from django.apps import AppConfig


class AiChatConfig(AppConfig):
    """기능적 설명: AI 채팅 앱을 Django에 등록하기 위한 설정 클래스.

    코드적 해석: INSTALLED_APPS에 'apps.ai_chat'이 등록되면 Django가 이 클래스를 읽어
    앱의 이름(name)과 모델 기본 키 형식(BigAutoField)을 적용한다.
    """

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.ai_chat'
