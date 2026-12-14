# 팔로우, 게시글, 게시글 사진 데이터 모델
from django.db import models
from django.db.models import F, Q

# 회원 모델의 앱 라벨은 'api' (apps/auth/apps.py 참고)
USER_MODEL = 'api.User'


class Follow(models.Model):
    """기능적 설명: 회원 사이의 팔로우 관계를 저장하는 모델.

    코드적 해석: follower(팔로우하는 회원)와 following(팔로우받는 회원)을 한 행으로 저장한다.
    같은 관계의 중복 저장과 자기 자신 팔로우는 DB 제약 조건으로 막는다.
    """

    follower = models.ForeignKey(USER_MODEL, on_delete=models.CASCADE, related_name='following_relations')
    following = models.ForeignKey(USER_MODEL, on_delete=models.CASCADE, related_name='follower_relations')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        """기능적 설명: 팔로우 테이블 설정.

        코드적 해석: 같은 (follower, following) 쌍의 중복을 금지하고, follower와 following이 같은 행을 금지한다.
        """

        constraints = [
            models.UniqueConstraint(fields=['follower', 'following'], name='unique_follow'),
            models.CheckConstraint(condition=~Q(follower=F('following')), name='no_self_follow'),
        ]


class PostQuerySet(models.QuerySet):
    """기능적 설명: 게시글 조회에 공통으로 쓰는 조회 조건 모음.

    코드적 해석: 조회하는 회원에게 공개된 게시글만 남기는 조건을 한곳에 두어, 모든 조회 API가 같은 공개 규칙을 따르게 한다.
    """

    def visible_to(self, viewer):
        """기능적 설명: 조회하는 회원이 볼 수 있는 게시글만 남긴다.

        코드적 해석: 전체 공개 게시글은 항상 포함한다. 로그인한 회원이면 본인이 쓴 게시글과,
        본인이 팔로우하는 회원의 팔로워 공개 게시글을 추가로 포함한다.

        Args:
            viewer: 조회하는 회원. 로그인하지 않았으면 None 또는 AnonymousUser.

        Returns:
            공개 규칙을 적용한 게시글 QuerySet.
        """
        condition = Q(visibility=Post.Visibility.PUBLIC)

        if viewer is not None and viewer.is_authenticated:
            followed_ids = Follow.objects.filter(follower=viewer).values('following_id')
            condition |= Q(author=viewer)
            condition |= Q(visibility=Post.Visibility.FOLLOWERS, author_id__in=followed_ids)

        return self.filter(condition)


class Post(models.Model):
    """기능적 설명: 회원이 작성한 게시글 모델.

    코드적 해석: 작성자, 본문(비어 있을 수 있음), 공개 범위, 작성 시각, 마지막으로 수정한 시각(수정한 적이 없으면 비어 있음)을 저장한다. 사진은 PostImage가 게시글 번호로 연결해 저장한다.
    """

    class Visibility(models.TextChoices):
        """기능적 설명: 게시글을 볼 수 있는 범위.

        코드적 해석: PUBLIC은 모든 사람, FOLLOWERS는 작성자 본인과 작성자의 팔로워만 볼 수 있다.
        """

        PUBLIC = 'public', '전체 공개'
        FOLLOWERS = 'followers', '팔로워 공개'

    author = models.ForeignKey(USER_MODEL, on_delete=models.CASCADE, related_name='posts')
    content = models.TextField(blank=True, default='')
    visibility = models.CharField(max_length=10, choices=Visibility.choices, default=Visibility.PUBLIC)
    created_at = models.DateTimeField(auto_now_add=True)
    # 수정에 성공한 시각 (한 번도 수정하지 않았으면 비어 있음)
    edited_at = models.DateTimeField(null=True, blank=True)

    objects = PostQuerySet.as_manager()

    class Meta:
        """기능적 설명: 게시글 테이블 설정.

        코드적 해석: 최신 글이 먼저 오도록 정렬하고, 작성자별 최신순 조회를 위한 색인을 둔다.
        """

        ordering = ['-created_at', '-id']
        indexes = [models.Index(fields=['author', '-created_at'])]


class PostImage(models.Model):
    """기능적 설명: 게시글에 첨부된 사진 모델.

    코드적 해석: 파일은 저장소에 두고 DB에는 상대 경로만 저장한다. position으로 사진의 표시 순서를 유지한다.
    """

    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='posts/')
    position = models.PositiveSmallIntegerField()

    class Meta:
        """기능적 설명: 게시글 사진 테이블 설정.

        코드적 해석: 표시 순서(position)대로 정렬한다.
        """

        ordering = ['position']
