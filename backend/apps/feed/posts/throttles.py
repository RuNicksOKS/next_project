# 게시글 API의 요청 횟수 제한 (허용 횟수는 config/settings/base.py에서 관리)
from rest_framework.throttling import UserRateThrottle


class PostCreateThrottle(UserRateThrottle):
    """기능적 설명: 사진 변환과 파일 저장을 동반하는 게시글 작성을 반복하는 시도를 제한한다.

    코드적 해석: 로그인한 회원별로 post_create 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    """

    scope = 'post_create'


class PostModifyThrottle(UserRateThrottle):
    """기능적 설명: 사진 변환과 파일 저장, 삭제를 동반하는 게시글 수정과 삭제를 반복하는 시도를 제한한다.

    코드적 해석: 로그인한 회원별로 post_modify 범위의 요청 시각을 캐시에 기록하고, 허용 횟수를 넘으면 429 응답을 보낸다.
    수정과 삭제가 같은 횟수를 함께 사용한다.
    """

    scope = 'post_modify'
