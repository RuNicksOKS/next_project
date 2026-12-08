from django.apps import AppConfig


# 인증 및 회원 관리 앱 설정
class AuthConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.auth'
    # 기본 라벨 'auth'는 django.contrib.auth와 충돌함
    # 기존 DB의 마이그레이션 이력과 콘텐츠 타입을 그대로 사용하도록 이전 앱 이름 'api'를 유지
    label = 'api'
    verbose_name = '인증 및 회원'
