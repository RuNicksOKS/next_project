# 팔로우와 언팔로우 API
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.auth.models import User
from apps.auth.session import MemberSessionAuthentication

from ..models import Follow
from .throttles import FollowThrottle


@api_view(['POST', 'DELETE'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@throttle_classes([FollowThrottle])
def follow(request, user_code):
    """기능적 설명: 로그인한 회원이 다른 회원을 팔로우하거나 언팔로우하는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원 본인이 팔로우하는 쪽이 되며, 팔로우하는 쪽을 요청값으로 받지 않는다.
    자기 자신이면 400, 대상 회원이 없으면 404를 반환한다. POST는 이미 팔로우 중이어도 오류 없이 유지하고,
    DELETE는 팔로우 중이 아니어도 오류 없이 처리한다. 처리 후 팔로우 여부와 대상 회원의 팔로워 수를 반환한다.

    Args:
        request: POST(팔로우) 또는 DELETE(언팔로우) 요청.
        user_code: 팔로우 대상 회원의 유저코드.

    Returns:
        성공 시 200과 팔로우 상태, 자기 자신이면 400, 대상이 없으면 404 응답.
    """
    target = get_object_or_404(User, user_code=user_code)

    if target.pk == request.user.pk:
        return Response({
            'success': False,
            'code': 'cannot_follow_self',
            'error': '자기 자신은 팔로우할 수 없습니다.'
        }, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'POST':
        Follow.objects.get_or_create(follower=request.user, following=target)
    else:
        Follow.objects.filter(follower=request.user, following=target).delete()

    return Response({
        'success': True,
        'is_following': request.method == 'POST',
        'follower_count': Follow.objects.filter(following=target).count(),
    }, status=status.HTTP_200_OK)
