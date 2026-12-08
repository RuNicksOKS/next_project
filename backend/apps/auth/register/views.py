# 회원가입 API
from django.db import IntegrityError, transaction
from django.utils.crypto import constant_time_compare
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes
from rest_framework.response import Response

from ..models import User, EmailVerification
from .serializers import validate_signup

# 인증번호 하나에 허용하는 틀린 입력 횟수 (이 횟수에 도달하면 인증번호 폐기)
MAX_CODE_ATTEMPTS = 5


# 코드적 해석: 오류 코드, 안내 문구, 문제 항목을 담은 400 응답 생성
# 기능적 설명: 회원가입 실패 응답의 형식 통일
def signup_error(code, message, field):
    return Response({
        'success': False,
        'code': code,
        'error': message,
        'field': field
    }, status=status.HTTP_400_BAD_REQUEST)


# 코드적 해석: 틀린 횟수를 1 늘려 저장하고, 허용 횟수에 도달하면 해당 이메일의 인증번호를 모두 삭제
# 기능적 설명: 인증번호를 계속 바꿔 넣어 맞히는 시도 차단
def reject_wrong_code(verification):
    verification.failed_attempts += 1

    if verification.failed_attempts >= MAX_CODE_ATTEMPTS:
        EmailVerification.objects.filter(email=verification.email).delete()
        return signup_error(
            'too_many_attempts',
            '인증번호를 5번 틀려 폐기했습니다. 인증번호를 다시 받아주세요.',
            'verification_code',
        )

    verification.save(update_fields=['failed_attempts'])
    return signup_error('invalid_code', '인증번호가 올바르지 않습니다.', 'verification_code')


# 코드적 해석: 입력값을 검사한 뒤 한 트랜잭션에서 최신 인증번호를 대조하고 계정을 생성.
#   성공하면 인증번호를 삭제하고, 틀리면 횟수를 기록.
#   가입 전 사용자가 호출하므로 세션 인증(CSRF 검사)을 적용하지 않음
# 기능적 설명: 이메일 인증번호 확인과 계정 생성을 한 번에 처리하는 회원가입 API
@api_view(['POST'])
@authentication_classes([])
def signup(request):
    """
    회원가입 API 엔드포인트 (이메일 인증번호 확인과 계정 생성을 한 번에 처리)
    """
    data = request.data if isinstance(request.data, dict) else {}
    cleaned, invalid_field = validate_signup(data)
    if invalid_field:
        return signup_error('invalid_input', '입력값이 올바르지 않습니다.', invalid_field)

    email = User.objects.normalize_email(cleaned['email'])
    if User.objects.filter(email=email).exists():
        return signup_error('email_taken', '이미 가입된 이메일입니다.', 'email')

    try:
        with transaction.atomic():
            # 행을 잠가, 같은 번호가 두 번 사용되거나 동시 요청으로 틀린 횟수가 누락되지 않게 함
            verification = EmailVerification.objects.select_for_update().filter(
                email=cleaned['email']
            ).order_by('-created_at').first()

            if not verification:
                return signup_error('invalid_code', '인증번호가 올바르지 않습니다.', 'verification_code')

            # 인증번호까지 일치해야 하므로, 이메일만 아는 사람은 가입할 수 없음
            if not constant_time_compare(verification.verification_code, cleaned['verification_code']):
                return reject_wrong_code(verification)

            if verification.is_expired():
                verification.delete()
                return signup_error('expired', '인증번호가 만료되었습니다. 다시 요청해주세요.', 'verification_code')

            user = User.objects.create_user(
                email=email,
                nickname=cleaned['nickname'],
                username=cleaned['username'],
                password=cleaned['password'],
                gender=cleaned['gender'],
                birth_date=cleaned['birthDate'],
                country=cleaned['country'],
                phone=cleaned['phone'],
                is_verified=True,
            )
            # 가입에 사용한 인증번호는 폐기
            EmailVerification.objects.filter(email=cleaned['email']).delete()
    except IntegrityError:
        # 같은 이메일의 가입 요청이 동시에 처리된 경우
        return signup_error('email_taken', '이미 가입된 이메일입니다.', 'email')

    return Response({
        'success': True,
        'message': '회원가입이 완료되었습니다.',
        'user': {
            'id': user.id,
            'email': user.email,
            'nickname': user.nickname,
            'username': user.username,
            'created_at': user.created_at
        }
    }, status=status.HTTP_201_CREATED)
