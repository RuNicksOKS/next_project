# 로그인 API와 로그인 상태 확인 API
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
from ..session import MemberSessionAuthentication, start_member_session
from .throttles import LoginThrottle


# 코드적 해석: 응답에 내보낼 회원 항목만 dict로 구성. 사진 주소는 저장소가 준 주소를 요청 기준의 전체 주소로 변환
#   (S3처럼 이미 전체 주소이면 그대로 유지), 사진이 없으면 None
# 기능적 설명: 로그인, 프로필 API가 같은 형식의 회원 정보를 반환 (비밀번호 해시 등은 제외)
def user_data(user, request):
    profile_image_url = None
    if user.profile_image:
        profile_image_url = request.build_absolute_uri(user.profile_image.url)

    return {
        'id': user.id,
        'email': user.email,
        'nickname': user.nickname,
        'username': user.username,
        'profile_image_url': profile_image_url,
    }


# 코드적 해석: 입력값 확인 후 비밀번호 해시를 대조하고, 일치하면 세션을 시작. IP별 횟수 제한 적용
#   로그인 전 요청이라 CSRF 토큰이 없으므로 JSON만 받음. 다른 사이트의 JSON 요청은 CORS 사전 검사에서
#   막히므로, 외부 폼 전송으로 방문자를 남의 계정에 로그인시킬 수 없음
# 기능적 설명: 이메일과 비밀번호로 로그인하는 API
@api_view(['POST'])
@authentication_classes([])
@parser_classes([JSONParser])
@throttle_classes([LoginThrottle])
def login(request):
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


# 코드적 해석: 세션 인증을 통과한 회원 정보와 CSRF 토큰을 반환. 응답은 캐시 금지, 비로그인은 401
# 기능적 설명: 화면이 로그인 상태를 확인하고 로그아웃에 필요한 토큰을 받는 API
@never_cache
@api_view(['GET'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response({
        'success': True,
        'user': user_data(request.user, request),
        'csrf_token': get_token(request._request)
    }, status=status.HTTP_200_OK)
