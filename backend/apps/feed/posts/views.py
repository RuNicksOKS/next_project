# 게시글 작성과 회원별 게시글 목록 API
from uuid import uuid4

from django.core.files.base import ContentFile
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    parser_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.auth.models import User
from apps.auth.session import (
    IsMemberOrGuest,
    MemberOrGuestSessionAuthentication,
    MemberSessionAuthentication,
)

from ..models import Post, PostImage
from ..payloads import post_data
from .serializers import (
    MAX_CONTENT_LENGTH,
    MAX_IMAGE_COUNT,
    convert_post_image,
    validate_post_input,
    validate_post_update,
)
from .throttles import PostCreateThrottle, PostModifyThrottle

PAGE_SIZE = 12

ERROR_MESSAGES = {
    'invalid_visibility': '공개 범위는 전체 공개 또는 팔로워 공개만 선택할 수 있습니다.',
    'content_too_long': f'글은 {MAX_CONTENT_LENGTH}자 이하로 작성해 주세요.',
    'too_many_images': f'사진은 {MAX_IMAGE_COUNT}장까지 올릴 수 있습니다.',
    'empty_post': '글 또는 사진을 하나 이상 입력해 주세요.',
    'file_too_large': '사진은 15MB 이하만 올릴 수 있습니다.',
    'total_too_large': '한 번에 올리는 사진은 합계 30MB 이하여야 합니다.',
    'invalid_image': 'JPG, PNG, WebP 사진만 올릴 수 있습니다.',
    'invalid_image_id': '이 게시글의 사진이 아닙니다.',
}


def _error_response(code):
    """기능적 설명: 게시글 작성 실패를 400 응답으로 만든다.

    코드적 해석: 오류 코드와 그에 맞는 안내 문구를 담아 400 응답을 반환한다.

    Args:
        code: ERROR_MESSAGES에 있는 오류 코드.

    Returns:
        400 응답.
    """
    return Response({
        'success': False,
        'code': code,
        'error': ERROR_MESSAGES[code],
    }, status=status.HTTP_400_BAD_REQUEST)


def _save_post(author, values, contents):
    """기능적 설명: 게시글과 사진을 저장한다. 중간에 실패하면 이미 저장한 사진 파일까지 정리한다.

    코드적 해석: 트랜잭션 안에서 게시글을 만들고 사진을 서버가 무작위로 지정한 이름으로 순서대로 저장한다.
    예외가 나면 DB는 롤백되므로, 이미 저장소에 쓴 파일을 직접 삭제한 뒤 예외를 다시 던진다.

    Args:
        author: 작성자.
        values: 검사된 content, visibility.
        contents: 변환된 사진(WebP 바이트) 목록.

    Returns:
        저장된 게시글.
    """
    saved_images = []
    try:
        with transaction.atomic():
            post = Post.objects.create(
                author=author, content=values['content'], visibility=values['visibility'],
            )
            for position, content in enumerate(contents):
                post_image = PostImage(post=post, position=position)
                post_image.image.save(f'{uuid4().hex}.webp', ContentFile(content), save=False)
                saved_images.append(post_image)
                post_image.save()
    except Exception:
        for post_image in saved_images:
            post_image.image.storage.delete(post_image.image.name)
        raise

    return post


@api_view(['POST'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
@throttle_classes([PostCreateThrottle])
def create_post(request):
    """기능적 설명: 로그인한 회원이 글과 사진으로 게시글을 작성하는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원 본인의 게시글만 작성하며, 작성자를 요청값으로 받지 않는다.
    본문, 공개 범위, 사진 개수를 검사하고, 모든 사진을 변환한 뒤에 저장한다. 하나라도 검사나 변환에 실패하면
    아무것도 저장하지 않고 400을 반환한다.

    Args:
        request: multipart 형식의 content, visibility, images를 담은 POST 요청.

    Returns:
        성공 시 201과 게시글, 입력 오류 시 400 응답.
    """
    values, error_code = validate_post_input(request.data, request.FILES)
    if error_code:
        return _error_response(error_code)

    contents = []
    for upload in values['uploads']:
        content, error_code = convert_post_image(upload)
        if error_code:
            return _error_response(error_code)
        contents.append(content)

    post = _save_post(request.user, values, contents)

    return Response({
        'success': True,
        'post': post_data(post, request),
    }, status=status.HTTP_201_CREATED)


def _delete_files(image_names):
    """기능적 설명: 저장소에서 사진 파일들을 지운다.

    코드적 해석: 사진 필드가 사용하는 저장소를 찾아 파일 이름마다 삭제를 실행한다. 이미 없는 파일은 저장소가 오류 없이 넘어간다.

    Args:
        image_names: 지울 파일의 저장소 내 이름 목록.
    """
    storage = PostImage._meta.get_field('image').storage
    for name in image_names:
        storage.delete(name)


def _update_post(request, post_id, contents):
    """기능적 설명: 게시글의 본문, 공개 범위, 사진을 수정한다. 중간에 실패하면 새로 저장한 사진 파일까지 정리한다.

    코드적 해석: 트랜잭션 안에서 작성자 본인의 게시글 행을 잠근 뒤, 잠근 상태의 사진 목록으로 입력을 다시 검사한다
    (동시에 다른 수정이 끼어들어도 사진 개수 상한이 지켜지도록). 통과하면 삭제할 사진을 지우고, 본문과 공개 범위를 저장하고 수정 시각을 현재로 기록하고,
    남은 사진의 순서를 0부터 다시 매기고, 새 사진을 서버가 무작위로 지정한 이름으로 뒤에 붙인다.
    저장이 커밋된 뒤에 삭제된 사진의 파일을 지우므로, 저장이 실패해도 기존 파일은 남는다.
    예외가 나면 DB는 롤백되므로, 이미 저장소에 쓴 새 파일을 직접 삭제한 뒤 예외를 다시 던진다.

    Args:
        request: 수정 요청.
        post_id: 수정할 게시글 번호.
        contents: 변환된 새 사진(WebP 바이트) 목록.

    Returns:
        (수정된 게시글, 오류 코드) 튜플. 게시글이 없거나 본인 글이 아니면 (None, 'not_found'), 검사에 실패하면 (None, 오류 코드).
    """
    saved_images = []
    removed_names = []
    try:
        with transaction.atomic():
            post = Post.objects.select_for_update().filter(pk=post_id, author=request.user).first()
            if post is None:
                return None, 'not_found'

            values, error_code = validate_post_update(request.data, request.FILES, post)
            if error_code:
                return None, error_code

            removed = list(post.images.filter(pk__in=values['remove_ids']))
            removed_names = [image.image.name for image in removed]
            post.images.filter(pk__in=values['remove_ids']).delete()

            post.content = values['content']
            post.visibility = values['visibility']
            post.edited_at = timezone.now()
            post.save(update_fields=['content', 'visibility', 'edited_at'])

            # 남은 사진의 순서를 빈틈없이 다시 매기고, 새 사진을 그 뒤에 붙임
            remaining = list(post.images.all())
            for position, image in enumerate(remaining):
                if image.position != position:
                    image.position = position
                    image.save(update_fields=['position'])

            for offset, content in enumerate(contents):
                post_image = PostImage(post=post, position=len(remaining) + offset)
                post_image.image.save(f'{uuid4().hex}.webp', ContentFile(content), save=False)
                saved_images.append(post_image)
                post_image.save()
    except Exception:
        _delete_files([image.image.name for image in saved_images])
        raise

    _delete_files(removed_names)
    return post, None


def _delete_post(request, post_id):
    """기능적 설명: 게시글과 첨부 사진 파일을 삭제한다.

    코드적 해석: 트랜잭션 안에서 작성자 본인의 게시글 행을 잠그고 사진 파일 이름을 모은 뒤 게시글을 삭제한다
    (사진 행은 함께 삭제된다). 삭제가 커밋된 뒤에 저장소의 사진 파일을 지우므로, 삭제가 실패해도 파일은 남는다.

    Args:
        request: 삭제 요청.
        post_id: 삭제할 게시글 번호.

    Returns:
        삭제했으면 True, 게시글이 없거나 본인 글이 아니면 False.
    """
    with transaction.atomic():
        post = Post.objects.select_for_update().filter(pk=post_id, author=request.user).first()
        if post is None:
            return False

        image_names = [image.image.name for image in post.images.all()]
        post.delete()

    _delete_files(image_names)
    return True


@api_view(['PATCH', 'DELETE'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
@throttle_classes([PostModifyThrottle])
def modify_post(request, post_id):
    """기능적 설명: 로그인한 회원이 자신의 게시글을 수정하거나 삭제하는 API.

    코드적 해석: 세션 인증과 CSRF 검사를 통과한 회원 본인의 게시글만 처리한다. 다른 회원의 글이나 없는 글은
    존재 여부를 알 수 없도록 똑같이 404를 반환한다. PATCH는 multipart의 content, visibility, remove_image_ids(삭제할 사진 번호),
    images(추가할 사진)를 받는다. 요청에 없는 값은 바꾸지 않는다. 먼저 현재 상태로 입력을 검사하고 새 사진을 모두 변환한 뒤
    저장하며, 하나라도 실패하면 아무것도 바꾸지 않고 400을 반환한다. DELETE는 게시글과 사진 파일을 삭제한다.

    Args:
        request: PATCH(수정) 또는 DELETE(삭제) 요청.
        post_id: 대상 게시글 번호.

    Returns:
        성공 시 200과 (수정이면) 게시글, 입력 오류 시 400, 없거나 본인 글이 아니면 404 응답.
    """
    not_found = Response({
        'success': False,
        'code': 'not_found',
        'error': '게시글을 찾을 수 없습니다.',
    }, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        if not _delete_post(request, post_id):
            return not_found
        return Response({'success': True}, status=status.HTTP_200_OK)

    post = Post.objects.prefetch_related('images').filter(pk=post_id, author=request.user).first()
    if post is None:
        return not_found

    # 사진 변환은 오래 걸리므로 잠금 전에 가벼운 검사로 먼저 걸러내고, 잠금 안에서 최신 상태로 다시 검사함
    values, error_code = validate_post_update(request.data, request.FILES, post)
    if error_code:
        return _error_response(error_code)

    contents = []
    for upload in values['uploads']:
        content, error_code = convert_post_image(upload)
        if error_code:
            return _error_response(error_code)
        contents.append(content)

    updated, error_code = _update_post(request, post_id, contents)
    if error_code == 'not_found':
        return not_found
    if error_code:
        return _error_response(error_code)

    updated = Post.objects.select_related('author').prefetch_related('images').get(pk=updated.pk)
    return Response({
        'success': True,
        'post': post_data(updated, request),
    }, status=status.HTTP_200_OK)


def _page_response(request, posts):
    """기능적 설명: 게시글 QuerySet을 페이지 단위로 잘라 목록 응답으로 만든다.

    코드적 해석: 요청의 page 값(숫자가 아니거나 1보다 작으면 1)에 해당하는 구간을 12개씩 가져온다.
    다음 페이지가 있는지 알기 위해 한 건 더 조회하고, 작성자와 사진은 미리 함께 불러와 게시글마다 추가 조회가 생기지 않게 한다.

    Args:
        request: page 쿼리 값을 담을 수 있는 GET 요청.
        posts: 공개 규칙과 정렬이 이미 적용된 게시글 QuerySet.

    Returns:
        게시글 목록과 has_next를 담은 200 응답.
    """
    try:
        page = max(int(request.query_params.get('page', 1)), 1)
    except ValueError:
        page = 1

    start = (page - 1) * PAGE_SIZE
    page_posts = list(
        posts.select_related('author').prefetch_related('images')[start:start + PAGE_SIZE + 1]
    )

    return Response({
        'success': True,
        'posts': [post_data(post, request) for post in page_posts[:PAGE_SIZE]],
        'has_next': len(page_posts) > PAGE_SIZE,
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([MemberOrGuestSessionAuthentication])
@permission_classes([IsMemberOrGuest])
def feed(request):
    """기능적 설명: 게시판에 표시할 게시글 목록을 조회하는 API.

    코드적 해석: 회원과 게스트만 호출할 수 있다. 회원에게는 모든 회원의 전체 공개 글, 본인이 쓴 글,
    본인이 팔로우하는 회원의 팔로워 공개 글을, 게스트에게는 전체 공개 글만 최신순으로 12개씩 나눠 반환한다.
    공개 규칙은 다른 목록 API와 같은 visible_to()를 사용한다.

    Args:
        request: page 쿼리 값을 담을 수 있는 GET 요청.

    Returns:
        200과 게시글 목록, 회원도 게스트도 아니면 401 응답.
    """
    return _page_response(request, Post.objects.visible_to(request.user))


@api_view(['GET'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([AllowAny])
def user_posts(request, user_code):
    """기능적 설명: 특정 회원의 게시글 목록을 조회하는 API. 조회하는 사람에게 공개된 글만 반환한다.

    코드적 해석: 로그인하지 않아도 호출할 수 있고, 로그인했다면 그 회원 기준으로 공개 규칙을 적용한다.
    대상 회원의 게시글을 최신순으로 12개씩 나눠 반환하며, 다음 페이지가 있는지 알려준다.
    page 값이 숫자가 아니거나 1보다 작으면 첫 페이지로 처리한다.

    Args:
        request: page 쿼리 값을 담을 수 있는 GET 요청.
        user_code: 게시글을 조회할 회원의 유저코드.

    Returns:
        200과 게시글 목록, 대상 회원이 없으면 404 응답.
    """
    author = get_object_or_404(User, user_code=user_code)

    return _page_response(request, Post.objects.visible_to(request.user).filter(author=author))
