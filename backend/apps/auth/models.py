from django.db import models
from django.core.validators import EmailValidator
from django.utils import timezone
import string
from datetime import timedelta
import secrets
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

# 유저코드에 쓸 문자: 0/O, 1/l/I처럼 헷갈리는 문자는 제외
USER_CODE_ALPHABET = ''.join(
    char for char in string.ascii_letters + string.digits if char not in '0O1lI'
)
USER_CODE_LENGTH = 10


def generate_user_code():
    """기능적 설명: 회원마다 하나씩 부여하는 고유 유저코드를 새로 만든다.

    코드적 해석: 헷갈리는 문자를 뺀 영문자와 숫자 중에서 보안용 난수(secrets)로 10자를 뽑아 이어 붙인다.
    이 함수는 값만 만들 뿐 중복 여부는 확인하지 않는다. 중복 확인은 User.save()가 하고, 최종 보장은 DB의 unique 제약이 한다.

    Returns:
        10자리 무작위 문자열.
    """
    return ''.join(secrets.choice(USER_CODE_ALPHABET) for _ in range(USER_CODE_LENGTH))


class UserManager(BaseUserManager):
    """기능적 설명: 회원 계정 생성을 담당하는 매니저.

    코드적 해석: 일반 회원 생성(create_user)과 관리자 생성(create_superuser) 두 가지 방법을 제공한다.
    """

    def create_user(self, email, nickname, username, password=None, **extra_fields):
        """기능적 설명: 비밀번호를 해시해 일반 회원을 저장한다.

        코드적 해석: 이메일이 없으면 오류를 내고, 이메일을 정규화한 뒤 회원 객체를 만든다.
        비밀번호는 원문 대신 해시로 바꿔 넣고 DB에 저장한 후 회원을 반환한다.

        Args:
            email: 로그인에 사용하는 이메일.
            nickname: 화면에 표시하는 닉네임.
            username: 회원의 실제 이름.
            password: 설정할 비밀번호 원문.
            **extra_fields: 성별, 생년월일 등 추가 항목.

        Returns:
            저장된 회원 객체.

        Raises:
            ValueError: 이메일이 비어 있을 때.
        """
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

    def create_superuser(self, email, nickname, username, password=None):
        """기능적 설명: 관리자 권한을 가진 계정을 생성한다.

        코드적 해석: 일반 회원과 같은 방식으로 계정을 만든 뒤 관리자와 스태프 권한을 켜고 다시 저장한다.

        Args:
            email: 로그인에 사용하는 이메일.
            nickname: 화면에 표시하는 닉네임.
            username: 회원의 실제 이름.
            password: 설정할 비밀번호 원문.

        Returns:
            저장된 관리자 회원 객체.
        """
        user = self.create_user(email, nickname, username, password)
        user.is_admin = True
        user.is_staff = True
        user.save(using=self._db)
        return user
    
class User(AbstractBaseUser):
    """기능적 설명: 웹사이트 회원 정보를 저장하는 모델. username에는 회원의 실제 이름을 저장한다.

    코드적 해석: 이메일을 로그인 ID로 사용하고, 닉네임, 성별, 생년월일, 국가, 휴대폰 번호, 프로필 사진 등을 함께 저장한다.
    UserManager를 매니저로 연결해 create_user 등으로 계정을 만든다.
    """

    email =models.EmailField(unique=True, validators=[EmailValidator()])
    # 가입 시 서버가 한 번만 부여하는 고유 코드 (editable=False라 폼과 요청값으로는 지정, 수정할 수 없음)
    user_code = models.CharField(max_length=USER_CODE_LENGTH, unique=True, editable=False)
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

    class Meta:
        """기능적 설명: 회원 테이블 설정.

        코드적 해석: 테이블 이름을 user_list로 지정한다.
        """

        db_table = 'user_list'

    def save(self, *args, **kwargs):
        """기능적 설명: 회원을 저장하되, 처음 저장할 때 고유 유저코드를 부여한다.

        코드적 해석: 유저코드가 비어 있으면 DB에 같은 코드가 없을 때까지 새로 만들어 지정한다. 이미 코드가 있는 회원은 바꾸지 않는다.
        update_fields로 일부 항목만 저장하는 경우에도 새 코드가 함께 저장되도록 목록에 추가한다.
        동시에 같은 코드가 만들어지는 드문 경우는 DB의 unique 제약이 막는다.

        Args:
            *args: 부모 save()에 그대로 넘길 위치 인자.
            **kwargs: 부모 save()에 그대로 넘길 키워드 인자.
        """
        if not self.user_code:
            code = generate_user_code()
            while User.objects.filter(user_code=code).exists():
                code = generate_user_code()
            self.user_code = code

            update_fields = kwargs.get('update_fields')
            if update_fields is not None:
                kwargs['update_fields'] = {*update_fields, 'user_code'}

        super().save(*args, **kwargs)

    def __str__(self):
        """기능적 설명: 관리자 화면 등에서 회원을 이메일로 표시한다.

        코드적 해석: 회원의 이메일 값을 그대로 반환한다.

        Returns:
            회원 이메일.
        """
        return self.email

class EmailVerification(models.Model):
    """기능적 설명: 회원가입에 사용하는 이메일 인증번호 모델.

    코드적 해석: 이메일별 인증번호, 만료 시각, 인증 여부, 가입 시도에서 틀린 횟수를 저장한다.
    """

    email =models.EmailField()
    verification_code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    failed_attempts = models.PositiveSmallIntegerField(default=0)

    class Meta:
        """기능적 설명: 인증번호 테이블 설정.

        코드적 해석: 테이블 이름과 관리자 화면에 표시할 모델 이름을 지정한다.
        """

        db_table = 'email_verification'
        verbose_name = 'Email Verification'
        verbose_name_plural = 'Email Verifications'

    def save(self, *args, **kwargs):
        """기능적 설명: 저장할 때 다음 값을 예측하기 어려운 가입 인증번호와 만료 시각을 자동으로 채운다.

        코드적 해석: 인증번호가 비어 있으면 secrets.choice로 영문 대문자와 숫자 중 6글자를 뽑아 넣는다.
        만료 시각이 비어 있으면 현재 시각의 10분 뒤로 지정한다. 그 다음 부모 클래스의 저장 동작을 실행한다.

        Args:
            *args: 부모 save에 그대로 전달할 위치 인자.
            **kwargs: 부모 save에 그대로 전달할 키워드 인자.
        """
        if not self.verification_code:
            # 숫자와 알파벳 혼합 6자리 코드 생성
            characters = string.ascii_uppercase + string.digits
            self.verification_code = ''.join(secrets.choice(characters) for _ in range(6))
        
        if not self.expires_at:
            # 10분 후 만료
            self.expires_at = timezone.now() + timedelta(minutes=10)
        
        super().save(*args, **kwargs)

    def is_expired(self):
        """기능적 설명: 인증번호의 만료 여부를 확인한다.

        코드적 해석: 현재 시각이 만료 시각을 지났는지 비교한다.

        Returns:
            만료되었으면 True.
        """
        return timezone.now() > self.expires_at

    def __str__(self):
        """기능적 설명: 관리자 화면 등에서 인증번호 내역을 이메일과 인증번호로 표시한다.

        코드적 해석: 이메일과 인증번호를 하이픈으로 이어 문자열로 만든다.

        Returns:
            "이메일 - 인증번호" 형식의 문자열.
        """
        return f"{self.email} - {self.verification_code}"

class PasswordResetToken(models.Model):
    """기능적 설명: 비밀번호 재설정 링크에 담기는 토큰을 저장하는 모델.

    코드적 해석: 이메일별 토큰, 생성 시각, 사용 여부, 만료 시각을 저장한다.
    """

    email =models.EmailField()
    token = models.CharField(max_length=64, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()

    class Meta:
        """기능적 설명: 재설정 토큰 테이블 설정.

        코드적 해석: 테이블 이름과 관리자 화면에 표시할 모델 이름을 지정한다.
        """

        db_table = 'password_reset_token'
        verbose_name = 'Password Reset Token'
        verbose_name_plural = 'Password Reset Tokens'

    def save(self, *args, **kwargs):
        """기능적 설명: 저장할 때 재설정 토큰과 만료 시각을 자동으로 채운다.

        코드적 해석: 토큰이 비어 있으면 secrets.token_urlsafe로 64자 길이의 무작위 토큰을 만든다.
        만료 시각이 비어 있으면 현재 시각의 1시간 뒤로 지정한다. 그 다음 부모 클래스의 저장 동작을 실행한다.

        Args:
            *args: 부모 save에 그대로 전달할 위치 인자.
            **kwargs: 부모 save에 그대로 전달할 키워드 인자.
        """
        if not self.token:
            # 64자리 랜덤 토큰 생성
            self.token = secrets.token_urlsafe(48)
        
        if not self.expires_at:
            # 1시간 후 만료
            self.expires_at = timezone.now() + timedelta(hours=1)
        
        super().save(*args, **kwargs)

    def is_expired(self):
        """기능적 설명: 재설정 토큰의 만료 여부를 확인한다.

        코드적 해석: 현재 시각이 만료 시각을 지났는지 비교한다.

        Returns:
            만료되었으면 True.
        """
        return timezone.now() > self.expires_at

    def __str__(self):
        """기능적 설명: 관리자 화면 등에서 토큰 내역을 이메일과 토큰 앞부분으로 표시한다.

        코드적 해석: 토큰 전체가 노출되지 않도록 앞 10글자만 잘라 이메일과 이어 붙인다.

        Returns:
            "이메일 - 토큰 앞부분..." 형식의 문자열.
        """
        return f"{self.email} - {self.token[:10]}..."
