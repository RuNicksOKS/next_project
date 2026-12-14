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

from ..models import User
from ..payloads import user_data
from ..session import MemberSessionAuthentication
from ..validators import is_valid_nickname, normalize_nickname
from .serializers import convert_profile_image
from .throttles import ProfileImageThrottle, ProfileNicknameThrottle

ERROR_MESSAGES = {
    'file_required': '사진 파일이 필요합니다.',
    'file_too_large': '사진은 15MB 이하만 올릴 수 있습니다.',
    'invalid_image': 'JPG, PNG, WebP 사진만 올릴 수 있습니다.',
}


def _replace_profile_image(member_id, content):
    """기능적 설명: 프로필 사진을 교체하거나 제거하고, 사용하지 않게 된 이전 파일을 정리한다.

    코드적 해석: 트랜잭션 안에서 회원 행을 잠근 상태로 이전 파일 이름을 읽고 새 값을 저장한다.
    content가 None이면 사진 없음으로 저장하고, 있으면 서버가 무작위로 지정한 이름으로 저장한다.
    저장이 커밋된 뒤에 이전 파일을 삭제하므로, 저장이 실패해도 이전 파일은 남는다.

    Args:
        member_id: 사진을 바꿀 회원의 번호.
        content: 새 사진(WebP 바이트). 사진을 제거하려면 None.

    Returns:
        갱신된 회원 객체.
    """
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


@api_view(['POST', 'DELETE'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
@throttle_classes([ProfileImageThrottle])
def profile_image(request):
    """기능적 설명: 프로필 사진을 변경하거나 삭제하는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원 본인의 사진만 처리하며, 대상 회원을 요청값으로 받지 않는다.
    POST는 multipart의 image 파일을 변환해 저장하고 변환에 실패하면 400을 반환한다. DELETE는 사진을 삭제한다.
    처리 후 갱신된 회원 정보를 반환한다.

    Args:
        request: POST(사진 변경) 또는 DELETE(사진 삭제) 요청.

    Returns:
        성공 시 200과 회원 정보, 파일 오류 시 400 응답.
    """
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


@api_view(['PATCH'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([JSONParser])
@throttle_classes([ProfileNicknameThrottle])
def nickname(request):
    """기능적 설명: 로그인한 회원의 닉네임을 변경하는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원 본인만 처리하며, 대상 회원을 요청값으로 받지 않는다.
    입력한 닉네임의 앞뒤 공백을 제거하고 가입과 같은 규칙으로 검사해, 맞지 않으면 400을 반환한다.
    규칙에 맞으면 저장하고 갱신된 회원 정보를 반환한다. 다른 회원과 같은 닉네임은 허용한다.

    Args:
        request: nickname을 담은 PATCH 요청.

    Returns:
        성공 시 200과 회원 정보, 규칙 위반 시 400 응답.
    """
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
