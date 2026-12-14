# 회원 프로필 요약 조회 API
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.auth.models import User
from apps.auth.session import MemberSessionAuthentication

from ..models import Follow, Post
from ..payloads import public_user_data


@api_view(['GET'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([AllowAny])
def user_profile(request, user_code):
    """기능적 설명: 회원의 프로필 요약(공개 정보, 게시글 수, 팔로워 수, 팔로잉 수, 팔로우 여부)을 조회하는 API.

    코드적 해석: 로그인하지 않아도 호출할 수 있다. 회원 정보는 이메일 등을 뺀 공개 항목만 반환한다.
    게시글 수는 조회하는 사람에게 공개된 글만 센다. 로그인한 회원이면 본인의 프로필인지, 이미 팔로우 중인지도 함께 알려준다.

    Args:
        request: GET 요청.
        user_code: 조회할 회원의 유저코드.

    Returns:
        200과 프로필 요약, 대상 회원이 없으면 404 응답.
    """
    member = get_object_or_404(User, user_code=user_code)
    viewer = request.user

    is_me = False
    is_following = False
    if viewer.is_authenticated:
        is_me = viewer.pk == member.pk
        is_following = Follow.objects.filter(follower=viewer, following=member).exists()

    return Response({
        'success': True,
        'user': public_user_data(member, request),
        'post_count': Post.objects.visible_to(viewer).filter(author=member).count(),
        'follower_count': Follow.objects.filter(following=member).count(),
        'following_count': Follow.objects.filter(follower=member).count(),
        'is_me': is_me,
        'is_following': is_following,
    }, status=status.HTTP_200_OK)
