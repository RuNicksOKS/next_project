# 비밀번호 찾기 및 재설정 테스트
from datetime import timedelta
from unittest import mock

from django.core import mail, signing
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APITestCase

from ..forgot_password.serializers import make_account_selection
from ..forgot_password.views import mask_email
from ..models import User, PasswordResetToken

LOOKUP_URL = '/api/test/lookup_reset_accounts/'
REQUEST_URL = '/api/test/request_password_reset/'
RESET_URL = '/api/test/reset_password/'
OLD_PASSWORD = 'Old-pass1!'
NEW_PASSWORD = 'New-pass1!'


class ForgotPasswordTestCase(APITestCase):
    """기능적 설명: 비밀번호 찾기 테스트의 공통 준비.

    코드적 해석: 테스트마다 요청 횟수 캐시를 비우고, 지정한 번호의 회원을 만드는 도우미를 제공.
    """

    def setUp(self):
        """기능적 설명: 테스트 간 횟수 제한이 서로 영향을 주지 않도록 준비.

        코드적 해석: 캐시 초기화 후 기본 회원 한 명 생성.
        """
        cache.clear()
        self.user = self.create_user('honggildong@example.com')

    def create_user(self, email, country='KR', phone='01012345678'):
        """기능적 설명: 번호 조회에 사용할 테스트 회원 생성.

        코드적 해석: create_user로 비밀번호가 해시된 회원 저장.

        Args:
            email: 회원 이메일.
            country: 회원의 국가 코드.
            phone: 회원의 핸드폰 번호.

        Returns:
            저장된 회원 객체.
        """
        return User.objects.create_user(
            email=email, nickname='tester', username='홍길동',
            password=OLD_PASSWORD, country=country, phone=phone,
        )


class AccountLookupTests(ForgotPasswordTestCase):
    """기능적 설명: 번호로 가입 이메일을 확인하는 기능의 검증.

    코드적 해석: 번호 조회 API의 응답 내용과 입력 검사, 횟수 제한을 확인.
    """

    def test_mask_email_by_length(self):
        """기능적 설명: 짧은 주소일수록 더 많이 가려지는지 확인.

        코드적 해석: 길이별 경계값의 마스킹 결과 비교.
        """
        self.assertEqual(mask_email('a@x.com'), '*@x.com')
        self.assertEqual(mask_email('ab@x.com'), 'a*@x.com')
        self.assertEqual(mask_email('abcd@x.com'), 'a***@x.com')
        self.assertEqual(mask_email('abcde@x.com'), 'ab***@x.com')

    def test_returns_masked_emails_only(self):
        """기능적 설명: 여러 계정 표시와 전체 이메일 비노출 확인.

        코드적 해석: 같은 번호의 회원 두 명을 조회해 가린 주소만 반환되는지 확인.
        """
        self.create_user('second@example.com')
        response = self.client.post(LOOKUP_URL, {'country': 'KR', 'phone': '01012345678'}, format='json')

        self.assertEqual(response.status_code, 200)
        masked = [account['masked_email'] for account in response.data['accounts']]
        self.assertEqual(masked, ['ho*********@example.com', 'se****@example.com'])
        self.assertNotIn('honggildong', response.content.decode())

    def test_country_must_match(self):
        """기능적 설명: 다른 국가의 같은 번호가 조회되지 않는지 확인.

        코드적 해석: 번호는 같고 국가만 다른 조건으로 조회.
        """
        response = self.client.post(LOOKUP_URL, {'country': 'JP', 'phone': '01012345678'}, format='json')
        self.assertEqual(response.data['accounts'], [])

    def test_rejects_invalid_input(self):
        """기능적 설명: 번호 없는 계정(관리자 등)의 조회와 잘못된 입력 차단 확인.

        코드적 해석: 빈 번호, 기호 포함, 자릿수 초과와 미달, 미지원 국가를 차례로 요청.
        """
        self.create_user('nophone@example.com', country='', phone='')
        cases = [('KR', ''), ('', ''), ('KR', '010-1234-5678'), ('KR', '1' * 6), ('KR', '1' * 16), ('XX', '01012345678')]
        for country, phone in cases:
            with self.subTest(country=country, phone=phone):
                response = self.client.post(LOOKUP_URL, {'country': country, 'phone': phone}, format='json')
                self.assertEqual(response.status_code, 400)

    def test_throttled_even_with_forged_forwarded_header(self):
        """기능적 설명: 횟수 제한과 헤더 위조 우회 차단 확인.

        코드적 해석: 허용 횟수(10회) 다음 요청을 X-Forwarded-For까지 바꿔 전송.
        """
        payload = {'country': 'KR', 'phone': '01012345678'}
        for _ in range(10):
            self.assertEqual(self.client.post(LOOKUP_URL, payload, format='json').status_code, 200)

        response = self.client.post(LOOKUP_URL, payload, format='json', HTTP_X_FORWARDED_FOR='10.0.0.1')
        self.assertEqual(response.status_code, 429)


class ResetLinkRequestTests(ForgotPasswordTestCase):
    """기능적 설명: 재설정 링크가 올바른 계정에만 전송되는지 검증.

    코드적 해석: 링크 전송 API의 두 가지 요청 방식과 실패 처리를 확인.
    """

    def test_sends_link_to_selected_account(self):
        """기능적 설명: 번호 조회부터 메일 발송까지의 정상 흐름 확인.

        코드적 해석: 조회 응답의 선택값으로 전송을 요청하고 발송함과 링크 확인.
        """
        lookup = self.client.post(LOOKUP_URL, {'country': 'KR', 'phone': '01012345678'}, format='json')
        selection = lookup.data['accounts'][0]['selection']
        response = self.client.post(REQUEST_URL, {'selection': selection}, format='json')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(mail.outbox[0].to, [self.user.email])
        token = PasswordResetToken.objects.get(email=self.user.email).token
        self.assertIn(f'/reset-password?token={token}', mail.outbox[0].body)

    def test_rejects_forged_selection(self):
        """기능적 설명: 번호 조회 없이 계정을 지정할 수 없는지 확인.

        코드적 해석: 임의 문자열, 다른 용도의 서명, 회원 ID를 그대로 보낸 요청 확인.
        """
        for selection in ['abc', signing.dumps(self.user.id), str(self.user.id)]:
            with self.subTest(selection=selection):
                response = self.client.post(REQUEST_URL, {'selection': selection}, format='json')
                self.assertEqual(response.data['code'], 'invalid_selection')
        self.assertEqual(len(mail.outbox), 0)

    def test_rejects_expired_selection(self):
        """기능적 설명: 유효 시간(5분)이 지난 선택값 거부 확인.

        코드적 해석: 서명 시각 기준으로 현재 시각을 6분 뒤로 바꿔 요청.
        """
        selection = make_account_selection(self.user.id)
        with mock.patch('django.core.signing.time.time', return_value=timezone.now().timestamp() + 360):
            response = self.client.post(REQUEST_URL, {'selection': selection}, format='json')
        self.assertEqual(response.data['code'], 'invalid_selection')
        self.assertEqual(len(mail.outbox), 0)

    def test_email_response_does_not_reveal_account(self):
        """기능적 설명: 이메일 방식에서 가입 여부가 드러나지 않는지 확인.

        코드적 해석: 가입된 이메일과 없는 이메일의 상태 코드와 본문을 비교.
        """
        existing = self.client.post(REQUEST_URL, {'email': self.user.email}, format='json')
        missing = self.client.post(REQUEST_URL, {'email': 'nobody@example.com'}, format='json')

        self.assertEqual((existing.status_code, existing.data), (missing.status_code, missing.data))
        self.assertEqual(len(mail.outbox), 1)

    def test_send_failure(self):
        """기능적 설명: 전송 실패 시 처리 확인 (이메일 방식은 실패를 숨김).

        코드적 해석: send_mail이 예외를 내도록 바꾸고 두 방식의 응답과 토큰 잔존 여부 확인.
        """
        with mock.patch('apps.auth.forgot_password.views.send_mail', side_effect=OSError('secret')):
            with self.assertLogs('apps.auth.forgot_password.views', level='ERROR'):
                by_email = self.client.post(REQUEST_URL, {'email': self.user.email}, format='json')
                by_selection = self.client.post(
                    REQUEST_URL, {'selection': make_account_selection(self.user.id)}, format='json')

        self.assertEqual(by_email.status_code, 200)
        self.assertEqual(by_selection.data['code'], 'send_failed')
        self.assertNotIn('secret', by_selection.content.decode())
        self.assertFalse(PasswordResetToken.objects.exists())

    def test_rejects_invalid_input(self):
        """기능적 설명: 잘못된 요청 형식 거부 확인.

        코드적 해석: 값 없음, 두 값 동시 전송, 잘못된 이메일, 객체가 아닌 본문을 요청.
        """
        for payload in [{}, {'email': 'a@b.com', 'selection': make_account_selection(self.user.id)}, {'email': 'abc'}, []]:
            with self.subTest(payload=payload):
                cache.clear()
                response = self.client.post(REQUEST_URL, payload, format='json')
                self.assertEqual(response.status_code, 400)

    def test_throttled(self):
        """기능적 설명: 메일 반복 발송 제한 확인.

        코드적 해석: 허용 횟수(5회) 다음 요청의 상태 코드 확인.
        """
        for _ in range(5):
            self.client.post(REQUEST_URL, {'email': self.user.email}, format='json')
        response = self.client.post(REQUEST_URL, {'email': self.user.email}, format='json')

        self.assertEqual(response.status_code, 429)
        self.assertEqual(len(mail.outbox), 5)


class PasswordResetTests(ForgotPasswordTestCase):
    """기능적 설명: 새 비밀번호 설정 기능의 검증.

    코드적 해석: 토큰 상태와 비밀번호 입력에 따른 변경 결과를 확인.
    """

    def reset(self, token, password=NEW_PASSWORD, confirm=None):
        """기능적 설명: 반복되는 요청 코드의 공통화.

        코드적 해석: 지정한 토큰과 비밀번호로 재설정 API 호출 (확인값을 생략하면 같은 값 사용).

        Args:
            token: 재설정 토큰.
            password: 새 비밀번호.
            confirm: 비밀번호 확인값. 생략하면 password와 같은 값을 사용.

        Returns:
            재설정 API의 응답.
        """
        if confirm is None:
            confirm = password
        payload = {'token': token, 'new_password': password, 'confirm_password': confirm}
        return self.client.post(RESET_URL, payload, format='json')

    def test_changes_password_once(self):
        """기능적 설명: 정상 변경과 토큰 재사용 차단 확인.

        코드적 해석: 변경 후 새 비밀번호 확인과 같은 토큰의 재요청 결과 확인.
        """
        token = PasswordResetToken.objects.create(email=self.user.email).token

        self.assertEqual(self.reset(token).status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(NEW_PASSWORD))
        self.assertEqual(self.reset(token, 'Other-pass1!').data['code'], 'invalid_token')

    def test_rejects_expired_or_unknown_token(self):
        """기능적 설명: 권한 없는 비밀번호 변경 차단 확인.

        코드적 해석: 만료 시각이 지난 토큰과 존재하지 않는 토큰으로 요청.
        """
        expired = PasswordResetToken.objects.create(
            email=self.user.email, expires_at=timezone.now() - timedelta(seconds=1))

        self.assertEqual(self.reset(expired.token).data['code'], 'expired')
        self.assertEqual(self.reset('unknown').data['code'], 'invalid_token')
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(OLD_PASSWORD))

    def test_password_rules(self):
        """기능적 설명: 서버의 비밀번호 규칙 검사 확인.

        코드적 해석: 규칙 위반 값들과 불일치 값을 보낸 뒤 경계 길이(8자, 64자)를 확인.
        """
        token = PasswordResetToken.objects.create(email=self.user.email).token
        for password in ['a', 'Aa1!aaa', 'Aa1!' + 'a' * 61, 'abcdefgh', ' New-pass1! ']:
            with self.subTest(password=password):
                self.assertEqual(self.reset(token, password).data['code'], 'invalid_password')
        self.assertEqual(self.reset(token, NEW_PASSWORD, OLD_PASSWORD).data['code'], 'password_mismatch')

        self.assertEqual(self.reset(token, 'Aa1!aaaa').status_code, 200)
        long_token = PasswordResetToken.objects.create(email=self.user.email).token
        self.assertEqual(self.reset(long_token, 'Aa1!' + 'a' * 60).status_code, 200)
