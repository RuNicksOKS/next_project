# 회원 로그인 상태(Django 세션) 관리
# 회원 모델(api.User)은 AUTH_USER_MODEL이 아니므로 django.contrib.auth의 login() 대신 별도의 세션 키를 사용
from django.middleware.csrf import rotate_token
from django.utils.crypto import constant_time_compare
from rest_framework.authentication import BaseAuthentication, SessionAuthentication

from .models import User

MEMBER_ID_KEY = 'member_id'
MEMBER_HASH_KEY = 'member_hash'


# 코드적 해석: 기존 세션을 버리고 새 세션에 회원 번호와 비밀번호 기반 해시를 저장한 뒤 CSRF 토큰 교체
# 기능적 설명: 로그인 상태 시작 (로그인 전에 심어 둔 세션 값을 이어서 쓰지 못하게 함)
def start_member_session(request, user):
    request.session.flush()
    request.session[MEMBER_ID_KEY] = user.pk
    request.session[MEMBER_HASH_KEY] = user.get_session_auth_hash()
    rotate_token(request)


# 코드적 해석: 세션의 회원을 조회하고 저장해 둔 해시가 현재 비밀번호의 해시와 다르면 세션을 삭제
# 기능적 설명: 현재 로그인한 회원 확인 (탈퇴했거나 비밀번호가 바뀐 계정의 로그인은 해제)
def get_session_member(request):
    member_id = request.session.get(MEMBER_ID_KEY)
    if member_id is None:
        return None

    user = User.objects.filter(pk=member_id).first()
    saved_hash = request.session.get(MEMBER_HASH_KEY, '')
    if user is None or not constant_time_compare(saved_hash, user.get_session_auth_hash()):
        request.session.flush()
        return None

    return user


# 코드적 해석: 세션에서 회원을 찾고, 찾은 경우 DRF의 CSRF 검사(GET 등 안전한 요청은 통과)를 적용
# 기능적 설명: 로그인이 필요한 API의 회원 인증과 요청 위조 방지
class MemberSessionAuthentication(BaseAuthentication):
    # 코드적 해석: 로그인 상태가 아니면 None, 맞으면 (회원, None) 반환
    # 기능적 설명: request.user에 로그인한 회원을 지정
    def authenticate(self, request):
        user = get_session_member(request._request)
        if user is None:
            return None

        SessionAuthentication().enforce_csrf(request)
        return (user, None)

    # 코드적 해석: WWW-Authenticate 헤더 값을 반환해 DRF가 403이 아닌 401로 응답하게 함
    # 기능적 설명: 로그인하지 않은 요청을 구분할 수 있는 응답 제공
    def authenticate_header(self, request):
        return 'Session'
