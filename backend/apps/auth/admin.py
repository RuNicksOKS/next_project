from django.contrib import admin
from .models import User, EmailVerification, PasswordResetToken

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    """기능적 설명: 관리자 화면에서 회원 목록을 조회하고 검색하는 설정.

    코드적 해석: 목록에 보여줄 열, 필터, 검색 대상 항목을 지정하고 @admin.register로 User 모델에 연결한다.
    """

    list_display = ('email', 'user_code', 'nickname', 'username', 'gender', 'birth_date', 'country', 'phone', 'is_verified', 'created_at')
    list_filter = ('is_verified', 'created_at')
    search_fields = ('email', 'user_code', 'nickname', 'username', 'phone')
    # 관리자 화면에서 올리면 크기 조정과 사진 정보 제거를 거치지 않으므로 프로필 사진은 읽기 전용
    readonly_fields = ('user_code', 'profile_image', 'created_at', 'updated_at')

@admin.register(EmailVerification)
class EmailVerificationAdmin(admin.ModelAdmin):
    """기능적 설명: 관리자 화면에서 이메일 인증번호 발급 내역을 확인하는 설정.

    코드적 해석: 목록에 보여줄 열, 필터, 검색 대상을 지정하고, 생성 시각과 만료 시각은 수정하지 못하게 읽기 전용으로 둔다.
    """

    list_display = ('email', 'verification_code', 'is_verified', 'created_at', 'expires_at')
    list_filter = ('is_verified', 'created_at')
    search_fields = ('email',)
    readonly_fields = ('created_at', 'expires_at')

@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    """기능적 설명: 관리자 화면에서 비밀번호 재설정 토큰 발급 내역을 확인하는 설정.

    코드적 해석: 목록에 보여줄 열, 필터, 검색 대상을 지정하고, 생성 시각과 만료 시각은 수정하지 못하게 읽기 전용으로 둔다.
    """

    list_display = ('email', 'token', 'is_used', 'created_at', 'expires_at')
    list_filter = ('is_used', 'created_at')
    search_fields = ('email',)
    readonly_fields = ('created_at', 'expires_at')
