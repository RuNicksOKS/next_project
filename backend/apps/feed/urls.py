# 피드 API 라우팅 (config/urls.py에서 /api/ 아래에 연결)
from django.urls import path

from .follows import views as follow_views
from .posts import views as post_views
from .profile import views as profile_views

# 기존 인증 API와 같이 /api/test/... 경로 규칙을 따름
urlpatterns = [
    path('test/posts/', post_views.create_post, name='test-post-create'),
    path('test/posts/<int:post_id>/', post_views.modify_post, name='test-post-modify'),
    path('test/feed/', post_views.feed, name='test-feed'),
    path('test/users/<str:user_code>/profile/', profile_views.user_profile, name='test-user-profile'),
    path('test/users/<str:user_code>/posts/', post_views.user_posts, name='test-user-posts'),
    path('test/users/<str:user_code>/follow/', follow_views.follow, name='test-user-follow'),
]
