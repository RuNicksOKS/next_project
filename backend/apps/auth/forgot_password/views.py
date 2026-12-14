# 비밀번호 찾기 및 재설정 API
import logging

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, throttle_classes
from rest_framework.response import Response

from ..models import User, PasswordResetToken
from .serializers import (
    AccountLookupSerializer,
    PasswordResetSerializer,
    ResetLinkRequestSerializer,
    make_account_selection,
)
from .throttles import AccountLookupThrottle, ResetLinkThrottle

logger = logging.getLogger(__name__)


def error_response(code, message, status_code=status.HTTP_400_BAD_REQUEST):
    """기능적 설명: 화면이 오류 코드로 상황을 구분할 수 있는 공통 실패 응답을 만든다.

    코드적 해석: 실패 여부, 오류 코드, 안내 문구를 담은 응답을 지정한 상태 코드로 생성한다.

    Args:
        code: 화면이 구분에 쓰는 오류 코드.
        message: 사용자에게 보여줄 안내 문구.
        status_code: HTTP 상태 코드. 기본값은 400.

    Returns:
        실패 응답.
    """
    return Response({'success': False, 'code': code, 'error': message}, status=status_code)


def mask_email(email):
    """기능적 설명: 본인은 알아볼 수 있으면서 타인에게 전체 주소가 드러나지 않도록 이메일을 가린다.

    코드적 해석: @ 앞부분의 길이에 따라 앞 0~2글자(5자 이상이면 2글자, 2~4자면 1글자, 그보다 짧으면 0글자)만 남기고
    나머지를 *로 바꾼다. 도메인은 그대로 둔다.

    Args:
        email: 가릴 이메일.

    Returns:
        일부가 *로 가려진 이메일.
    """
    local, domain = email.rsplit('@', 1)

    if len(local) >= 5:
        visible_length = 2
    elif len(local) >= 2:
        visible_length = 1
    else:
        visible_length = 0

    hidden_length = len(local) - visible_length
    return f"{local[:visible_length]}{'*' * hidden_length}@{domain}"


def send_reset_link(user):
    """기능적 설명: 지정한 회원에게 비밀번호 재설정 링크를 메일로 전달한다.

    코드적 해석: 해당 이메일의 기존 토큰을 지우고 새 토큰을 만들어, 토큰이 담긴 프론트엔드 재설정 주소를 메일로 보낸다.
    전송에 실패하면 새 토큰을 삭제한 뒤 예외를 그대로 다시 발생시켜 호출한 쪽이 처리하게 한다.

    Args:
        user: 링크를 받을 회원.

    Raises:
        Exception: 메일 전송에 실패했을 때.
    """
    PasswordResetToken.objects.filter(email=user.email).delete()
    reset_token = PasswordResetToken.objects.create(email=user.email)
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={reset_token.token}"

    subject = 'Next.js 비밀번호 재설정'
    message = f'''
        안녕하세요, {user.username}님!

        비밀번호 재설정 요청을 받았습니다.

        아래 링크를 클릭하여 새 비밀번호를 설정해주세요:
        {reset_url}

        이 링크는 1시간 후 만료됩니다.
        만약 비밀번호 재설정을 요청하지 않으셨다면, 이 이메일을 무시해주세요.

        감사합니다.
        Next.js 팀
    '''

    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=False)
    except Exception:
        reset_token.delete()
        raise


@api_view(['POST'])
@authentication_classes([])
@throttle_classes([AccountLookupThrottle])
def lookup_reset_accounts(request):
    """기능적 설명: 핸드폰 번호로 가입한 이메일을 확인하는 API.

    코드적 해석: 입력값을 검사해 잘못되었으면 400을 반환한다. 국가 코드와 번호가 모두 일치하는 회원을 찾아
    가린 이메일과 서명한 선택값의 목록을 반환한다. 로그인 전 사용자가 호출하므로 세션 인증(CSRF 검사)은 적용하지 않는다.

    Args:
        request: country와 phone을 담은 POST 요청.

    Returns:
        성공 시 계정 목록(가린 이메일, 선택값)을 담은 응답, 입력 오류 시 400 응답.
    """
    serializer = AccountLookupSerializer(data=request.data)
    if not serializer.is_valid():
        return error_response('invalid_input', '입력값이 올바르지 않습니다.')

    users = User.objects.filter(
        country=serializer.validated_data['country'],
        phone=serializer.validated_data['phone'],
    ).order_by('id')

    accounts = []
    for user in users:
        accounts.append({
            'masked_email': mask_email(user.email),
            'selection': make_account_selection(user.id),
        })

    return Response({'success': True, 'accounts': accounts})


@api_view(['POST'])
@authentication_classes([])
@throttle_classes([ResetLinkThrottle])
def request_password_reset(request):
    """기능적 설명: 비밀번호 재설정 링크를 메일로 보내는 API. 이메일 입력 방식은 가입 여부를 노출하지 않는다.

    코드적 해석: 입력값을 검사해 잘못되었으면 400을 반환한다. selection 방식이면 선택값이 가리키는 회원에게
    링크를 보내고 전송에 실패하면 500으로 알린다. email 방식이면 계정이 있을 때만 링크를 보내되,
    계정 존재 여부나 전송 결과와 관계없이 항상 같은 성공 응답을 반환한다.

    Args:
        request: email 또는 selection 중 하나를 담은 POST 요청.

    Returns:
        성공 시 200, 입력 오류나 만료된 선택값은 400, selection 방식의 전송 실패는 500 응답.
    """
    serializer = ResetLinkRequestSerializer(data=request.data)
    if not serializer.is_valid():
        if 'selection' in serializer.errors:
            return error_response('invalid_selection', '선택 정보가 만료되었습니다. 다시 조회해주세요.')
        return error_response('invalid_input', '입력값이 올바르지 않습니다.')

    if 'selection' in serializer.validated_data:
        user = User.objects.filter(id=serializer.validated_data['selection']).first()
        if user is None:
            return error_response('invalid_selection', '선택 정보가 만료되었습니다. 다시 조회해주세요.')

        try:
            send_reset_link(user)
        except Exception:
            logger.exception('비밀번호 재설정 메일 전송 실패 (user_id=%s)', user.id)
            return error_response(
                'send_failed', '이메일 전송에 실패했습니다. 다시 시도해주세요.',
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
    else:
        email = User.objects.normalize_email(serializer.validated_data['email'])
        user = User.objects.filter(email=email).first()
        if user is not None:
            try:
                send_reset_link(user)
            except Exception:
                # 실패를 알리면 가입 여부가 드러나므로 기록만 남김
                logger.exception('비밀번호 재설정 메일 전송 실패 (user_id=%s)', user.id)

    return Response({'success': True, 'message': '일치하는 계정이 있으면 재설정 링크를 보냈습니다.'})


@api_view(['POST'])
@authentication_classes([])
def reset_password(request):
    """기능적 설명: 재설정 링크의 토큰으로 새 비밀번호를 설정하는 API. 토큰은 한 번만 사용할 수 있다.

    코드적 해석: 입력값을 검사해 항목별 오류 코드를 반환한다. 통과하면 트랜잭션 안에서 사용되지 않은 토큰 행을 잠가 조회한다.
    토큰이 없으면 오류, 만료되었으면 삭제 후 오류를 반환한다. 회원이 있으면 새 비밀번호를 저장하고 토큰을 사용 처리한다.
    비밀번호 저장과 사용 처리는 함께 수행된다.

    Args:
        request: token, new_password, confirm_password를 담은 POST 요청.

    Returns:
        성공 시 200, 입력 오류나 유효하지 않거나 만료된 토큰은 오류 코드를 담은 400 응답.
    """
    serializer = PasswordResetSerializer(data=request.data)
    if not serializer.is_valid():
        if 'new_password' in serializer.errors:
            return error_response('invalid_password', '비밀번호 규칙에 맞지 않습니다.')
        if 'confirm_password' in serializer.errors:
            return error_response('password_mismatch', '비밀번호가 일치하지 않습니다.')
        return error_response('invalid_input', '토큰과 새 비밀번호가 필요합니다.')

    with transaction.atomic():
        # 같은 토큰이 동시에 두 번 사용되지 않도록 행을 잠금
        reset_token = PasswordResetToken.objects.select_for_update().filter(
            token=serializer.validated_data['token'],
            is_used=False,
        ).first()
        if reset_token is None:
            return error_response('invalid_token', '유효하지 않은 토큰입니다.')

        if reset_token.is_expired():
            reset_token.delete()
            return error_response('expired', '토큰이 만료되었습니다. 다시 요청해주세요.')

        user = User.objects.filter(email=reset_token.email).first()
        if user is None:
            return error_response('invalid_token', '유효하지 않은 토큰입니다.')

        user.set_password(serializer.validated_data['new_password'])
        user.save()

        reset_token.is_used = True
        reset_token.save()

    return Response({'success': True, 'message': '비밀번호가 성공적으로 변경되었습니다.'})
