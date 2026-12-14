# 피드 API 응답에 쓰는 데이터 구성 (게시글, 프로필 기능이 함께 사용)


def public_user_data(user, request):
    """기능적 설명: 다른 회원에게 보여줘도 되는 회원 정보만 응답용으로 만든다. 이메일 등 개인정보는 제외한다.

    코드적 해석: id, 유저코드, 닉네임, 프로필 사진 주소만 dict로 구성한다. 사진이 있으면 요청 기준의 전체 주소로 변환하고 없으면 None으로 둔다.

    Args:
        user: 정보를 내보낼 회원.
        request: 전체 주소를 만들 때 기준이 되는 요청.

    Returns:
        id, user_code, nickname, profile_image_url을 담은 dict.
    """
    profile_image_url = None
    if user.profile_image:
        profile_image_url = request.build_absolute_uri(user.profile_image.url)

    return {
        'id': user.id,
        'user_code': user.user_code,
        'nickname': user.nickname,
        'profile_image_url': profile_image_url,
    }


def post_data(post, request):
    """기능적 설명: 게시글 한 건을 응답용 데이터로 만든다.

    코드적 해석: 본문, 공개 범위, 작성 시각, 수정 시각(수정한 적이 없으면 None), 작성자, 사진 목록(표시 순서대로, 각각 수정할 때 쓰는 id와 주소)을 dict로 구성한다.
    사진은 prefetch_related('images')로 미리 불러온 값을 사용하면 게시글마다 추가 조회가 생기지 않는다.

    Args:
        post: 응답에 담을 게시글.
        request: 사진의 전체 주소를 만들 때 기준이 되는 요청.

    Returns:
        id, content, visibility, created_at, edited_at, author, images(id와 주소)를 담은 dict.
    """
    return {
        'id': post.id,
        'content': post.content,
        'visibility': post.visibility,
        'created_at': post.created_at.isoformat(),
        'edited_at': post.edited_at.isoformat() if post.edited_at else None,
        'author': public_user_data(post.author, request),
        'images': [
            {'id': image.id, 'url': request.build_absolute_uri(image.image.url)}
            for image in post.images.all()
        ],
    }
