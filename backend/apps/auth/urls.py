# 인증 API 라우팅 (config/urls.py에서 /api/ 아래에 연결)
from django.urls import path

from .forgot_password import views as forgot_password_views
from .login import views as login_views
from .logout import views as logout_views
from .profile import views as profile_views
from .register import email_verification
from .register import views as register_views

# 프론트엔드가 호출 중인 기존 경로(/api/test/...)를 그대로 유지
urlpatterns = [
    path('test/signup/', register_views.signup, name='test-signup'),
    path('test/login/', login_views.login, name='test-login'),
    path('test/me/', login_views.current_user, name='test-me'),
    path('test/logout/', logout_views.logout, name='test-logout'),
    path('test/profile/image/', profile_views.profile_image, name='test-profile-image'),
    path('test/profile/nickname/', profile_views.nickname, name='test-profile-nickname'),
    path('test/send_verification_email/', email_verification.send_verification_email,
         name='test-send-verification-email'),
    path('test/lookup_reset_accounts/', forgot_password_views.lookup_reset_accounts,
         name='test-lookup-reset-accounts'),
    path('test/request_password_reset/', forgot_password_views.request_password_reset,
         name='test-request-password-reset'),
    path('test/reset_password/', forgot_password_views.reset_password, name='test-reset-password'),
]
