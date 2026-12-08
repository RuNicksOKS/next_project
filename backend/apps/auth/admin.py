from django.contrib import admin
from .models import User, EmailVerification, PasswordResetToken

# 관리자 화면의 회원 목록 설정
@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'nickname', 'username', 'gender', 'birth_date', 'country', 'phone', 'is_verified', 'created_at')
    list_filter = ('is_verified', 'created_at')
    search_fields = ('email', 'nickname', 'username', 'phone')
    # 관리자 화면에서 올리면 크기 조정과 사진 정보 제거를 거치지 않으므로 프로필 사진은 읽기 전용
    readonly_fields = ('profile_image', 'created_at', 'updated_at')

# 관리자 화면의 이메일 인증번호 목록 설정
@admin.register(EmailVerification)
class EmailVerificationAdmin(admin.ModelAdmin):
    list_display = ('email', 'verification_code', 'is_verified', 'created_at', 'expires_at')
    list_filter = ('is_verified', 'created_at')
    search_fields = ('email',)
    readonly_fields = ('created_at', 'expires_at')

# 관리자 화면의 비밀번호 재설정 토큰 목록 설정
@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ('email', 'token', 'is_used', 'created_at', 'expires_at')
    list_filter = ('is_used', 'created_at')
    search_fields = ('email',)
    readonly_fields = ('created_at', 'expires_at')
