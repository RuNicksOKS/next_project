from django.apps import AppConfig


class AuthConfig(AppConfig):
    """기능적 설명: 인증 및 회원 관리 앱을 Django에 등록하기 위한 설정 클래스.

    코드적 해석: INSTALLED_APPS에 'apps.auth'가 등록되면 Django가 이 클래스를 읽어
    앱 이름, 모델 기본 키 형식, 앱 라벨, 관리자 화면 표시 이름을 적용한다.
    """

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.auth'
    # 기본 라벨 'auth'는 django.contrib.auth와 충돌함
    # 기존 DB의 마이그레이션 이력과 콘텐츠 타입을 그대로 사용하도록 이전 앱 이름 'api'를 유지
    label = 'api'
    verbose_name = '인증 및 회원'
