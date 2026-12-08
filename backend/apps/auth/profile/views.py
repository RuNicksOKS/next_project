# 프로필 사진 변경, 삭제와 닉네임 변경 API
from uuid import uuid4

from django.core.files.base import ContentFile
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    parser_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.parsers import JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from ..login.views import user_data
from ..models import User
from ..register.serializers import is_valid_nickname, normalize_nickname
from ..session import MemberSessionAuthentication
from .serializers import convert_profile_image
from .throttles import ProfileImageThrottle, ProfileNicknameThrottle

ERROR_MESSAGES = {
    'file_required': '사진 파일이 필요합니다.',
    'file_too_large': '사진은 15MB 이하만 올릴 수 있습니다.',
    'invalid_image': 'JPG, PNG, WebP 사진만 올릴 수 있습니다.',
}


# 코드적 해석: 회원 행을 잠근 상태에서 이전 파일 이름을 읽고 새 값을 저장한 뒤, 커밋 후 이전 파일 삭제
#   content가 None이면 사진 없음으로 저장. 파일 이름은 서버가 무작위로 지정
# 기능적 설명: 프로필 사진을 교체하거나 제거하고 사용하지 않는 파일 정리
def _replace_profile_image(member_id, content):
    with transaction.atomic():
        member = User.objects.select_for_update().get(pk=member_id)
        old_name = member.profile_image.name

        if content is None:
            member.profile_image = ''
        else:
            member.profile_image.save(f'{uuid4().hex}.webp', ContentFile(content), save=False)
        member.save(update_fields=['profile_image', 'updated_at'])

    if old_name:
        member.profile_image.storage.delete(old_name)

    return member


# 코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원 본인의 사진만 처리 (대상 회원을 요청값으로 받지 않음)
#   POST는 multipart의 image 파일을 변환해 저장, DELETE는 삭제
# 기능적 설명: 프로필 사진 변경, 삭제 API
@api_view(['POST', 'DELETE'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
@throttle_classes([ProfileImageThrottle])
def profile_image(request):
    content = None

    if request.method == 'POST':
        content, error_code = convert_profile_image(request.FILES.get('image'))
        if error_code:
            return Response({
                'success': False,
                'code': error_code,
                'error': ERROR_MESSAGES[error_code]
            }, status=status.HTTP_400_BAD_REQUEST)

    member = _replace_profile_image(request.user.pk, content)

    return Response({
        'success': True,
        'user': user_data(member, request)
    }, status=status.HTTP_200_OK)


# 코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원 본인의 닉네임을 앞뒤 공백 제거 후 가입과 같은 규칙으로 검사해 저장
#   (대상 회원을 요청값으로 받지 않으며, 다른 회원과 같은 닉네임은 허용)
# 기능적 설명: 닉네임 변경 API
@api_view(['PATCH'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([JSONParser])
@throttle_classes([ProfileNicknameThrottle])
def nickname(request):
    data = request.data if isinstance(request.data, dict) else {}
    new_nickname = data.get('nickname')
    if isinstance(new_nickname, str):
        new_nickname = normalize_nickname(new_nickname)

    if not isinstance(new_nickname, str) or not is_valid_nickname(new_nickname):
        return Response({
            'success': False,
            'code': 'invalid_nickname',
            'error': '닉네임은 2~20자의 글자, 숫자, 밑줄(_)과 글자 사이 띄어쓰기 한 칸만 사용할 수 있습니다.'
        }, status=status.HTTP_400_BAD_REQUEST)

    request.user.nickname = new_nickname
    request.user.save(update_fields=['nickname', 'updated_at'])

    return Response({
        'success': True,
        'user': user_data(request.user, request)
    }, status=status.HTTP_200_OK)
