# API 응답에 쓰는 데이터 구성 (로그인, 프로필이 함께 사용)


def user_data(user, request):
    """기능적 설명: 로그인, 프로필 API가 같은 형식의 회원 정보를 반환하도록 응답용 데이터를 만든다. 비밀번호 해시 등은 제외한다.

    코드적 해석: 응답에 내보낼 회원 항목만 dict로 구성한다. 프로필 사진이 있으면 저장소가 준 주소를
    요청 기준의 전체 주소로 변환하고(S3처럼 이미 전체 주소이면 그대로 유지), 사진이 없으면 None으로 둔다.

    Args:
        user: 정보를 내보낼 회원.
        request: 전체 주소를 만들 때 기준이 되는 요청.

    Returns:
        id, user_code, email, nickname, username, profile_image_url을 담은 dict.
    """
    profile_image_url = None
    if user.profile_image:
        profile_image_url = request.build_absolute_uri(user.profile_image.url)

    return {
        'id': user.id,
        'user_code': user.user_code,
        'email': user.email,
        'nickname': user.nickname,
        'username': user.username,
        'profile_image_url': profile_image_url,
    }
