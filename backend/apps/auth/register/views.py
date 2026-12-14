# 회원가입 API와 가입 인증번호 전송 API
import logging
import re

from django.conf import settings
from django.core.mail import send_mail
from django.db import IntegrityError, transaction
from django.utils.crypto import constant_time_compare
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, throttle_classes
from rest_framework.response import Response

from ..models import User, EmailVerification
from .serializers import validate_signup
from .throttles import VerificationEmailThrottle

logger = logging.getLogger(__name__)

# 인증번호 하나에 허용하는 틀린 입력 횟수 (이 횟수에 도달하면 인증번호 폐기)
MAX_CODE_ATTEMPTS = 5


def signup_error(code, message, field):
    """기능적 설명: 회원가입 실패 응답의 형식을 통일한다.

    코드적 해석: 오류 코드, 안내 문구, 문제가 된 항목 이름을 담은 400 응답을 만든다.

    Args:
        code: 프론트엔드가 구분에 쓰는 오류 코드.
        message: 사용자에게 보여줄 안내 문구.
        field: 문제가 된 입력 항목 이름.

    Returns:
        400 응답.
    """
    return Response({
        'success': False,
        'code': code,
        'error': message,
        'field': field
    }, status=status.HTTP_400_BAD_REQUEST)


def reject_wrong_code(verification):
    """기능적 설명: 인증번호를 계속 바꿔 넣어 맞히는 시도를 차단한다.

    코드적 해석: 틀린 횟수를 1 늘린다. 허용 횟수에 도달하면 해당 이메일의 인증번호를 모두 삭제하고
    폐기 안내 응답을 반환한다. 도달하지 않았으면 늘어난 횟수만 저장하고 인증번호 오류 응답을 반환한다.

    Args:
        verification: 틀린 번호가 입력된 인증번호 기록.

    Returns:
        인증번호 오류를 알리는 400 응답.
    """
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


@api_view(['POST'])
@authentication_classes([])
def signup(request):
    """기능적 설명: 이메일 인증번호 확인과 계정 생성을 한 번에 처리하는 회원가입 API.

    코드적 해석: 입력값을 검사하고 이미 가입된 이메일인지 확인한다. 하나의 트랜잭션 안에서 해당 이메일의
    최신 인증번호를 잠근 채 조회해 입력한 번호와 대조한다. 번호가 없거나 틀리면 오류로 처리하고(틀리면 횟수를 기록),
    만료되었으면 삭제한 뒤 오류를 반환한다. 통과하면 계정을 만들고 사용한 인증번호를 삭제한다.
    가입 전 사용자가 호출하므로 세션 인증(CSRF 검사)은 적용하지 않는다.

    Args:
        request: 가입 정보와 verification_code를 담은 POST 요청.

    Returns:
        성공 시 201과 회원 정보, 실패 시 오류 코드를 담은 400 응답.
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


@api_view(['POST'])
@throttle_classes([VerificationEmailThrottle])
def send_verification_email(request):
    """기능적 설명: 회원가입에 사용할 이메일 인증번호를 메일로 전송하는 API.

    코드적 해석: 이메일이 문자열로 있는지, 형식이 맞는지, 이미 가입된 이메일이 아닌지를 차례로 확인하고
    실패하면 400을 반환한다. 통과하면 같은 이메일의 기존 인증번호를 삭제하고 새 인증번호를 저장한 뒤 메일로 보낸다.
    메일 전송이 실패하면 방금 저장한 인증번호를 삭제한다. IP별 요청 횟수 제한이 적용되며,
    예상하지 못한 오류의 내용은 응답에 노출하지 않고 서버 로그에만 기록한다.

    Args:
        request: email을 담은 POST 요청.

    Returns:
        성공 시 200, 입력 오류 시 400, 메일 전송 실패나 서버 오류 시 500 응답.
    """
    try:
        data = request.data if isinstance(request.data, dict) else {}
        email = data.get('email')

        if not isinstance(email, str) or not email:
            return Response({
                'success': False,
                'error': '이메일이 필요합니다.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 이메일 형식 검증
        email_regex = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
        if not re.match(email_regex, email):
            return Response({
                'success': False,
                'error': '올바른 이메일 형식이 아닙니다.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 이미 가입된 이메일인지 확인
        if User.objects.filter(email=User.objects.normalize_email(email)).exists():
            return Response({
                'success': False,
                'code': 'email_taken',
                'error': '이미 가입된 이메일입니다.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 기존 인증번호 삭제
        EmailVerification.objects.filter(email=email).delete()

        # 새로운 인증번호 생성
        verification = EmailVerification.objects.create(email=email)

        # 이메일 전송
        subject = 'Next.js 회원가입 인증번호'
        message = f'''
            안녕하세요!

            Next.js 회원가입을 위한 인증번호입니다.

            인증번호: {verification.verification_code}

            이 인증번호는 10분 후 만료됩니다.
            인증번호를 입력하여 회원가입을 완료해주세요.

            감사합니다.
            Next.js 팀
        '''

        try:
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )

            return Response({
                'success': True,
                'message': '인증번호가 전송되었습니다.'
            }, status=status.HTTP_200_OK)

        except Exception:
            logger.exception('가입 인증번호 메일 전송 실패')
            # 이메일 전송 실패 시 인증 레코드 삭제
            verification.delete()
            return Response({
                'success': False,
                'error': '이메일 전송에 실패했습니다. 다시 시도해주세요.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    except Exception:
        logger.exception('가입 인증번호 전송 처리 중 오류')
        return Response({
            'success': False,
            'error': '서버 오류가 발생했습니다.'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
