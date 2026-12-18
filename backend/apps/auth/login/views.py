# 로그인 API, 게스트 로그인 API, 로그인 상태 확인 API, 로그아웃 API
from django.middleware.csrf import get_token
from django.views.decorators.cache import never_cache
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    parser_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.parsers import JSONParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from ..models import User
from ..payloads import user_data
from ..session import (
    Guest,
    IsMemberOrGuest,
    MemberOrGuestSessionAuthentication,
    MemberSessionAuthentication,
    start_guest_session,
    start_member_session,
)
from .throttles import GuestLoginThrottle, LoginThrottle


@api_view(['POST'])
@authentication_classes([])
@parser_classes([JSONParser])
@throttle_classes([LoginThrottle])
def login(request):
    """기능적 설명: 이메일과 비밀번호로 로그인하는 API.

    코드적 해석: 이메일과 비밀번호가 문자열로 모두 있는지 확인하고, 없으면 400을 반환한다.
    이메일로 회원을 찾아 비밀번호 해시를 대조하며, 계정이 없거나 비밀번호가 틀리면 같은 401 응답을 보낸다.
    일치하면 세션을 시작하고 회원 정보를 반환한다. IP별 요청 횟수 제한이 적용된다.
    로그인 전 요청이라 CSRF 토큰이 없으므로 JSON만 받는다. 다른 사이트의 JSON 요청은 CORS 사전 검사에서
    막히므로, 외부 폼 전송으로 방문자를 남의 계정에 로그인시킬 수 없다.

    Args:
        request: email과 password를 담은 JSON 요청.

    Returns:
        성공 시 200과 회원 정보, 입력 누락 시 400, 인증 실패 시 401 응답.
    """
    data = request.data if isinstance(request.data, dict) else {}
    email = data.get('email')
    password = data.get('password')

    if not isinstance(email, str) or not isinstance(password, str) or not email or not password:
        return Response({
            'success': False,
            'error': '이메일과 비밀번호가 필요합니다.'
        }, status=status.HTTP_400_BAD_REQUEST)

    # 가입 시와 같은 방식으로 이메일을 정규화(도메인 소문자)해서 조회
    user = User.objects.filter(email=User.objects.normalize_email(email.strip())).first()

    if user is None:
        # 응답 시간 차이로 가입 여부가 드러나지 않도록 해시 연산을 한 번 수행
        User().set_password(password)

    # 계정이 없는 경우와 비밀번호가 틀린 경우는 같은 응답을 반환
    if user is None or not user.check_password(password):
        return Response({
            'success': False,
            'error': '이메일 또는 비밀번호가 올바르지 않습니다.'
        }, status=status.HTTP_401_UNAUTHORIZED)

    start_member_session(request._request, user)

    return Response({
        'success': True,
        'message': '로그인에 성공했습니다.',
        'user': user_data(user, request)
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@authentication_classes([])
@throttle_classes([GuestLoginThrottle])
def guest_login(request):
    """기능적 설명: 계정 없이 게스트로 들어오는 API.

    코드적 해석: JSON 요청인지 확인하고 아니면 415를 반환한다. 다른 사이트의 JSON 요청은 CORS 사전 검사에서
    막히므로, 외부 폼 전송으로 방문자의 로그인을 게스트로 바꿀 수 없다. 확인되면 게스트 세션을 시작한다.
    IP별 요청 횟수 제한이 적용된다.

    Args:
        request: JSON 형식의 POST 요청.

    Returns:
        성공 시 200, JSON 요청이 아니면 415 응답.
    """
    # 본문이 없는 요청은 parser_classes가 거르지 못하므로 형식을 직접 확인
    if request.content_type.split(';')[0].strip() != 'application/json':
        return Response({
            'success': False,
            'error': 'JSON 요청만 받습니다.'
        }, status=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE)

    start_guest_session(request._request)

    return Response({'success': True}, status=status.HTTP_200_OK)


@never_cache
@api_view(['GET'])
@authentication_classes([MemberOrGuestSessionAuthentication])
@permission_classes([IsMemberOrGuest])
def current_user(request):
    """기능적 설명: 화면이 로그인 상태를 확인하고, 로그아웃 등에 필요한 CSRF 토큰을 받는 API.

    코드적 해석: 세션 인증을 통과한 회원의 정보와 CSRF 토큰을 반환한다. 게스트는 회원 정보 없이(user가 null)
    is_guest를 참으로 반환한다. 로그인 상태가 바뀌어도 오래된 응답이 쓰이지 않도록 응답 캐시를 금지하며,
    회원도 게스트도 아니면 401로 응답한다.

    Args:
        request: 세션 쿠키를 가진 요청.

    Returns:
        is_guest, user, csrf_token을 담은 200 응답.
    """
    is_guest = isinstance(request.user, Guest)

    return Response({
        'success': True,
        'is_guest': is_guest,
        'user': None if is_guest else user_data(request.user, request),
        'csrf_token': get_token(request._request)
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
def logout(request):
    """기능적 설명: 현재 브라우저의 로그인을 해제하는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 요청만 처리한다. 세션 데이터를 DB에서 삭제하고
    세션 쿠키를 만료시킨 뒤 성공 응답을 반환한다.

    Args:
        request: 로그인 상태의 POST 요청.

    Returns:
        로그아웃 성공을 알리는 200 응답.
    """
    request.session.flush()

    return Response({
        'success': True,
        'message': '로그아웃했습니다.'
    }, status=status.HTTP_200_OK)
