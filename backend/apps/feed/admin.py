# 피드 및 게시글 관리자 설정
from django.contrib import admin

from .models import Follow, Post, PostImage


class PostImageInline(admin.TabularInline):
    """기능적 설명: 게시글 수정 화면 안에 첨부 사진을 함께 표시한다.

    코드적 해석: PostImage를 Post 관리 화면의 표 형태 인라인으로 연결한다.
    관리자 화면에서 올리면 크기 조정과 사진 정보 제거를 거치지 않으므로 사진은 읽기 전용으로 두고 추가는 막는다.
    """

    model = PostImage
    extra = 0
    readonly_fields = ('image', 'position')

    def has_add_permission(self, request, obj=None):
        """기능적 설명: 관리자 화면에서 사진을 직접 추가하지 못하게 한다.

        코드적 해석: 항상 False를 반환한다.

        Args:
            request: 관리자 요청.
            obj: 부모 게시글.

        Returns:
            False.
        """
        return False


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    """기능적 설명: 관리자 화면에서 게시글을 조회하고 관리한다.

    코드적 해석: 작성자, 공개 범위, 작성 시각을 목록에 보여주고 공개 범위로 거를 수 있게 한다.
    """

    list_display = ('id', 'author', 'visibility', 'created_at')
    list_filter = ('visibility',)
    inlines = [PostImageInline]


@admin.register(Follow)
class FollowAdmin(admin.ModelAdmin):
    """기능적 설명: 관리자 화면에서 팔로우 관계를 조회하고 관리한다.

    코드적 해석: 팔로우하는 회원, 팔로우받는 회원, 시각을 목록에 보여준다.
    """

    list_display = ('id', 'follower', 'following', 'created_at')
