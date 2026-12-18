# 회원 로그인 상태와 게스트 상태(Django 세션) 관리
# 회원 모델(api.User)은 AUTH_USER_MODEL이 아니므로 django.contrib.auth의 login() 대신 별도의 세션 키를 사용
from uuid import uuid4

from django.conf import settings
from django.middleware.csrf import rotate_token
from django.utils.crypto import constant_time_compare
from rest_framework.authentication import BaseAuthentication, SessionAuthentication
from rest_framework.permissions import BasePermission

from .models import User

MEMBER_ID_KEY = 'member_id'
MEMBER_HASH_KEY = 'member_hash'
GUEST_ID_KEY = 'guest_id'


class Guest:
    """기능적 설명: 로그인하지 않고 게스트로 들어온 방문자.

    코드적 해석: DB에 저장하지 않는다. is_authenticated가 거짓이므로 회원 전용 권한과 팔로워 공개 규칙에서는
    비로그인 방문자와 똑같이 취급되고, IsMemberOrGuest를 지정한 API만 사용할 수 있다.

    Attributes:
        pk: 게스트 세션을 서로 구분하는 값. 회원 번호와 겹치지 않는 문자열이다.
    """

    is_authenticated = False

    def __init__(self, guest_id):
        """기능적 설명: 게스트 객체를 만든다.

        코드적 해석: 세션에 저장된 게스트 값 앞에 'guest-'를 붙여 pk로 보관한다.

        Args:
            guest_id: 게스트 세션에 저장된 무작위 값.
        """
        self.pk = f'guest-{guest_id}'


def start_member_session(request, user):
    """기능적 설명: 로그인 상태를 시작한다. 로그인 전에 심어 둔 세션 값을 이어서 쓰지 못하게 한다.

    코드적 해석: 기존 세션을 모두 버리고 새 세션에 회원 번호와 비밀번호 기반 해시를 저장한 뒤 CSRF 토큰을 교체한다.

    Args:
        request: 로그인 요청.
        user: 로그인에 성공한 회원.
    """
    request.session.flush()
    request.session[MEMBER_ID_KEY] = user.pk
    request.session[MEMBER_HASH_KEY] = user.get_session_auth_hash()
    rotate_token(request)


def start_guest_session(request):
    """기능적 설명: 게스트 상태를 시작한다. 기존 로그인 상태는 해제한다.

    코드적 해석: 기존 세션을 모두 버리고 새 세션에 무작위 게스트 값을 저장한다. 세션 유지 시간을 게스트용으로 줄이고
    CSRF 토큰을 교체한다.

    Args:
        request: 게스트 로그인 요청.
    """
    request.session.flush()
    request.session[GUEST_ID_KEY] = uuid4().hex
    request.session.set_expiry(settings.GUEST_SESSION_AGE)
    rotate_token(request)


def get_session_member(request):
    """기능적 설명: 현재 로그인한 회원을 확인한다. 탈퇴했거나 비밀번호가 바뀐 계정의 로그인은 해제한다.

    코드적 해석: 세션에 저장된 회원 번호로 회원을 조회한다. 회원이 없거나 세션에 저장해 둔 해시가
    현재 비밀번호의 해시와 다르면 세션을 삭제하고 None을 반환한다. 모두 일치하면 회원을 반환한다.

    Args:
        request: 확인할 요청.

    Returns:
        로그인한 회원 객체. 로그인 상태가 아니면 None.
    """
    member_id = request.session.get(MEMBER_ID_KEY)
    if member_id is None:
        return None

    user = User.objects.filter(pk=member_id).first()
    saved_hash = request.session.get(MEMBER_HASH_KEY, '')
    if user is None or not constant_time_compare(saved_hash, user.get_session_auth_hash()):
        request.session.flush()
        return None

    return user


class MemberSessionAuthentication(BaseAuthentication):
    """기능적 설명: 로그인이 필요한 API에서 회원을 인증하고 요청 위조(CSRF)를 막는 인증 클래스.

    코드적 해석: 세션에서 회원을 찾고, 찾은 경우 DRF의 CSRF 검사를 적용한다. GET 등 안전한 요청은 검사를 통과한다.
    """

    def authenticate(self, request):
        """기능적 설명: request.user에 로그인한 회원을 지정한다.

        코드적 해석: 세션에서 회원을 조회해 없으면 None을 반환한다. 있으면 CSRF 검사를 실행한 뒤 (회원, None)을 반환한다.

        Args:
            request: DRF 요청.

        Returns:
            (회원, None) 튜플. 로그인 상태가 아니면 None.
        """
        user = get_session_member(request._request)
        if user is None:
            return None

        SessionAuthentication().enforce_csrf(request)
        return (user, None)

    def authenticate_header(self, request):
        """기능적 설명: 로그인하지 않은 요청에 403이 아닌 401 응답을 주도록 한다.

        코드적 해석: DRF는 WWW-Authenticate 헤더 값이 있을 때 인증 실패를 401로 응답하므로 'Session' 값을 반환한다.

        Args:
            request: DRF 요청.

        Returns:
            WWW-Authenticate 헤더에 담을 문자열.
        """
        return 'Session'


class MemberOrGuestSessionAuthentication(MemberSessionAuthentication):
    """기능적 설명: 게스트도 사용할 수 있는 API에서 회원 또는 게스트를 인증하는 인증 클래스.

    코드적 해석: 먼저 회원으로 인증하고, 회원이 아니면 세션의 게스트 값을 확인한다. 게스트에게도 CSRF 검사를 적용한다.
    """

    def authenticate(self, request):
        """기능적 설명: request.user에 회원 또는 게스트를 지정한다.

        코드적 해석: 회원이면 회원을 반환한다. 아니면 세션에서 게스트 값을 읽어 없으면 None을 반환하고,
        있으면 CSRF 검사를 실행한 뒤 (게스트, None)을 반환한다.

        Args:
            request: DRF 요청.

        Returns:
            (회원 또는 게스트, None) 튜플. 둘 다 아니면 None.
        """
        member_result = super().authenticate(request)
        if member_result is not None:
            return member_result

        guest_id = request._request.session.get(GUEST_ID_KEY)
        if guest_id is None:
            return None

        SessionAuthentication().enforce_csrf(request)
        return (Guest(guest_id), None)


class IsMemberOrGuest(BasePermission):
    """기능적 설명: 회원과 게스트에게만 API 사용을 허용하는 권한.

    코드적 해석: 요청자가 로그인한 회원이거나 게스트면 허용하고, 그 외 비로그인 요청은 거절한다.
    """

    def has_permission(self, request, view):
        """기능적 설명: 요청자가 회원 또는 게스트인지 확인한다.

        코드적 해석: request.user가 인증된 회원이거나 Guest 객체면 True를 반환한다.

        Args:
            request: DRF 요청.
            view: 호출된 API.

        Returns:
            허용 여부.
        """
        return request.user.is_authenticated or isinstance(request.user, Guest)
