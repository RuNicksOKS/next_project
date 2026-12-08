from django.db import models
from django.core.validators import EmailValidator
from django.utils import timezone
import string
from datetime import timedelta
import secrets
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

# 회원 계정 생성을 담당하는 매니저
class UserManager(BaseUserManager):
    # 비밀번호를 해시해 사용자를 저장하는 함수 (extra_fields: 성별, 생년월일 등 추가 항목)
    def create_user(self, email, nickname, username, password=None, **extra_fields):
        if not email:
            raise ValueError('이메일은 필수 항목입니다.')
        
        user = self.model(
            email=self.normalize_email(email),
            nickname=nickname,
            username=username,
            **extra_fields,
        )
        user.set_password(password) # 비밀번호를 해시(암호화) 처리
        user.save(using=self._db)
        return user

    # 관리자 권한을 가진 계정을 생성하는 함수
    def create_superuser(self, email, nickname, username, password=None):
        user = self.create_user(email, nickname, username, password)
        user.is_admin = True
        user.is_staff = True
        user.save(using=self._db)
        return user
    
# 웹사이트 회원 정보를 저장하는 모델 (username에는 회원의 이름을 저장)
class User(AbstractBaseUser):
    email = models.EmailField(unique=True, validators=[EmailValidator()])
    nickname = models.CharField(max_length=100)
    username = models.CharField(max_length=100)
    # 아래 항목은 가입 화면 없이 만든 계정(관리자 등)을 위해 빈 값을 허용
    gender = models.CharField(max_length=10, choices=[('male', '남성'), ('female', '여성')], blank=True, default='')
    birth_date = models.DateField(null=True, blank=True)
    country = models.CharField(max_length=2, blank=True, default='')  # ISO 국가 코드 (예: KR)
    phone = models.CharField(max_length=15, blank=True, default='')  # 국가번호를 제외한 숫자
    is_verified = models.BooleanField(default=False)
    # 파일은 저장소에 두고 DB에는 상대 경로만 저장 (비어 있으면 화면에서 기본 이미지 표시)
    profile_image = models.ImageField(upload_to='profile/', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # 이 모델을 관리할 매니저 연결 (이게 있어야 create_user를 찾음)
    objects = UserManager()

    # 로그인 시 ID로 사용할 필드
    USERNAME_FIELD = 'email'
    # 슈퍼유저 생성 시 추가로 물어볼 필드
    REQUIRED_FIELDS = ['username', 'nickname']

    # 회원 테이블 설정
    class Meta:
        db_table = 'user_list'

    # 회원을 이메일로 표시하는 함수
    def __str__(self):
        return self.email

# 코드적 해석: 이메일별 인증번호와 만료 시각, 가입 시도에서 틀린 횟수를 저장
# 기능적 설명: 회원가입에 사용하는 이메일 인증번호 모델
class EmailVerification(models.Model):
    email = models.EmailField()
    verification_code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    failed_attempts = models.PositiveSmallIntegerField(default=0)

    # 인증번호 테이블 설정
    class Meta:
        db_table = 'email_verification'
        verbose_name = 'Email Verification'
        verbose_name_plural = 'Email Verifications'

    # 코드적 해석: 인증번호가 없으면 secrets.choice로 영문 대문자와 숫자 중 6글자를 뽑고,
    #   만료 시각이 없으면 10분 뒤로 지정한 다음 저장
    # 기능적 설명: 다음 값을 예측하기 어려운 가입 인증번호 발급
    def save(self, *args, **kwargs):
        if not self.verification_code:
            # 숫자와 알파벳 혼합 6자리 코드 생성
            characters = string.ascii_uppercase + string.digits
            self.verification_code = ''.join(secrets.choice(characters) for _ in range(6))
        
        if not self.expires_at:
            # 10분 후 만료
            self.expires_at = timezone.now() + timedelta(minutes=10)
        
        super().save(*args, **kwargs)

    # 인증번호 만료 여부를 확인하는 함수
    def is_expired(self):
        return timezone.now() > self.expires_at

    # 이메일과 인증번호를 표시하는 함수
    def __str__(self):
        return f"{self.email} - {self.verification_code}"

# 비밀번호 재설정 토큰을 저장하는 모델
class PasswordResetToken(models.Model):
    email = models.EmailField()
    token = models.CharField(max_length=64, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()

    # 재설정 토큰 테이블 설정
    class Meta:
        db_table = 'password_reset_token'
        verbose_name = 'Password Reset Token'
        verbose_name_plural = 'Password Reset Tokens'

    # 토큰과 만료 시각이 없으면 생성한 뒤 저장하는 함수
    def save(self, *args, **kwargs):
        if not self.token:
            # 64자리 랜덤 토큰 생성
            self.token = secrets.token_urlsafe(48)
        
        if not self.expires_at:
            # 1시간 후 만료
            self.expires_at = timezone.now() + timedelta(hours=1)
        
        super().save(*args, **kwargs)

    # 토큰 만료 여부를 확인하는 함수
    def is_expired(self):
        return timezone.now() > self.expires_at

    # 이메일과 토큰 앞부분을 표시하는 함수
    def __str__(self):
        return f"{self.email} - {self.token[:10]}..."
