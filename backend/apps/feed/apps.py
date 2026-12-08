from django.apps import AppConfig


# 피드 및 게시글 관리 앱 설정
class FeedConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.feed'
