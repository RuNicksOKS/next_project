# 가입 인증번호 전송 API (인증번호 확인은 register/views.py의 회원가입 API에서 처리)
import logging
import re

from django.conf import settings
from django.core.mail import send_mail
from rest_framework import status
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response

from ..models import User, EmailVerification
from .throttles import VerificationEmailThrottle

logger = logging.getLogger(__name__)


# 코드적 해석: 입력과 가입 여부를 확인한 뒤 새 인증번호를 저장해 메일로 보내며,
#             요청 횟수를 제한하고 오류 내용은 응답 대신 서버 로그에 기록
# 기능적 설명: 가입용 이메일 인증번호를 전송하는 API
@api_view(['POST'])
@throttle_classes([VerificationEmailThrottle])
def send_verification_email(request):
    """
    이메일 인증번호 전송 API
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
