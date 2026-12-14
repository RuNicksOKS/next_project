# 회원가입 테스트
from datetime import timedelta
from unittest import mock

from django.core import mail
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APITestCase

from ..models import User, EmailVerification

SEND_CODE_URL = '/api/test/send_verification_email/'
SIGNUP_URL = '/api/test/signup/'
CODE = 'ABC123'
WRONG_CODE = 'ZZZ999'


class VerificationEmailTests(APITestCase):
    """기능적 설명: 가입 인증번호 메일 전송 기능의 검증.

    코드적 해석: 인증번호 전송 API의 발송 내용, 실패 처리, 입력 검사, 횟수 제한을 확인.
    """

    def setUp(self):
        """기능적 설명: 테스트 간 횟수 제한이 서로 영향을 주지 않도록 준비.

        코드적 해석: 요청 횟수가 기록된 캐시 초기화.
        """
        cache.clear()

    def send_code(self, email, **extra):
        """기능적 설명: 반복되는 요청 코드의 공통화.

        코드적 해석: 지정한 이메일로 인증번호 전송 API 호출.

        Args:
            email: 인증번호를 받을 이메일.
            **extra: 요청에 함께 전달할 헤더 등 추가 인자.

        Returns:
            인증번호 전송 API의 응답.
        """
        return self.client.post(SEND_CODE_URL, {'email': email}, format='json', **extra)

    def test_sends_code(self):
        """기능적 설명: 정상 전송 확인.

        코드적 해석: 발송함의 수신자와 본문에 저장된 인증번호가 있는지 확인.
        """
        response = self.send_code('new@example.com')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(mail.outbox[0].to, ['new@example.com'])
        self.assertIn(EmailVerification.objects.get().verification_code, mail.outbox[0].body)

    def test_send_failure_hides_details(self):
        """기능적 설명: 전송 실패 시 오류 내용이 노출되지 않는지 확인.

        코드적 해석: send_mail이 예외를 내도록 바꾸고 응답, 로그, 인증번호 잔존 여부 확인.
        """
        with mock.patch('apps.auth.register.views.send_mail', side_effect=OSError('smtp-secret')):
            with self.assertLogs('apps.auth.register.views', level='ERROR'):
                response = self.send_code('new@example.com')

        self.assertEqual(response.status_code, 500)
        self.assertNotIn('smtp-secret', response.content.decode())
        self.assertFalse(EmailVerification.objects.exists())

    def test_unexpected_error_hides_details(self):
        """기능적 설명: 예상하지 못한 오류의 내용도 응답에 담기지 않는지 확인.

        코드적 해석: 메일 전송 전 단계에서 예외가 나도록 바꾸고 응답 본문 확인.
        """
        with mock.patch.object(EmailVerification.objects, 'create', side_effect=RuntimeError('db-secret')):
            with self.assertLogs('apps.auth.register.views', level='ERROR'):
                response = self.send_code('new@example.com')

        self.assertEqual(response.status_code, 500)
        self.assertNotIn('db-secret', response.content.decode())

    def test_rejects_invalid_input(self):
        """기능적 설명: 잘못된 입력에는 메일을 보내지 않는지 확인.

        코드적 해석: 빈 값, 형식 오류, 문자열이 아닌 값과 객체가 아닌 본문을 요청.
        """
        for payload in [{}, {'email': ''}, {'email': 'abc'}, {'email': 123}, []]:
            with self.subTest(payload=payload):
                cache.clear()
                response = self.client.post(SEND_CODE_URL, payload, format='json')
                self.assertEqual(response.status_code, 400)
        self.assertEqual(len(mail.outbox), 0)

    def test_rejects_registered_email(self):
        """기능적 설명: 이미 가입한 주소에는 메일을 보내지 않는지 확인.

        코드적 해석: 가입된 이메일로 요청.
        """
        User.objects.create_user(email='used@example.com', nickname='tester', username='홍길동', password='Old-pass1!')

        self.assertEqual(self.send_code('used@example.com').data['code'], 'email_taken')
        self.assertEqual(len(mail.outbox), 0)

    def test_throttled(self):
        """기능적 설명: 받는 주소를 바꿔도 IP당 횟수 제한이 적용되는지 확인.

        코드적 해석: 서로 다른 주소로 5회 보낸 뒤, X-Forwarded-For까지 바꿔 6번째 요청.
        """
        for number in range(5):
            self.assertEqual(self.send_code(f'user{number}@example.com').status_code, 200)

        response = self.send_code('user5@example.com', HTTP_X_FORWARDED_FOR='10.0.0.1')
        self.assertEqual(response.status_code, 429)
        self.assertEqual(len(mail.outbox), 5)


class SignupCodeTests(APITestCase):
    """기능적 설명: 가입 인증번호 폐기 규칙의 검증.

    코드적 해석: 회원가입 API의 인증번호 사용 후 삭제, 틀린 횟수 제한, 만료 처리를 확인.
    """

    def setUp(self):
        """기능적 설명: 가입 테스트의 공통 준비.

        코드적 해석: 정해진 번호의 인증번호 저장.
        """
        self.create_code(CODE)

    def create_code(self, code, email='new@example.com'):
        """기능적 설명: 발급된 인증번호 상태 준비.

        코드적 해석: 지정한 번호로 인증번호 레코드 생성.

        Args:
            code: 저장할 인증번호.
            email: 인증번호를 발급받은 이메일.

        Returns:
            저장된 인증번호 기록.
        """
        return EmailVerification.objects.create(email=email, verification_code=code)

    def signup(self, code):
        """기능적 설명: 반복되는 가입 요청 도우미.

        코드적 해석: 유효한 회원 정보에 지정한 인증번호를 담아 회원가입 요청.

        Args:
            code: 가입 요청에 담을 인증번호.

        Returns:
            회원가입 API의 응답.
        """
        return self.client.post(SIGNUP_URL, {
            'email': 'new@example.com', 'password': 'Old-pass1!', 'confirmPassword': 'Old-pass1!',
            'username': '홍길동', 'nickname': 'tester', 'gender': 'male', 'birthDate': '2000-01-01',
            'country': 'KR', 'phone': '01012345678', 'verification_code': code,
        }, format='json')

    def test_used_code_is_discarded(self):
        """기능적 설명: 한 번 사용한 인증번호를 다시 쓸 수 없는지 확인.

        코드적 해석: 가입 성공 후 레코드가 없고, 계정을 지운 뒤 같은 번호로는 가입이 실패하는지 확인.
        """
        self.assertEqual(self.signup(CODE).status_code, 201)
        self.assertFalse(EmailVerification.objects.exists())

        User.objects.all().delete()

        self.assertEqual(self.signup(CODE).data['code'], 'invalid_code')
        self.assertFalse(User.objects.exists())

    def test_four_wrong_attempts_keep_code(self):
        """기능적 설명: 허용 횟수 직전의 경계값 확인.

        코드적 해석: 네 번 틀린 뒤 맞는 번호는 가입에 성공하는지 확인.
        """
        for _ in range(4):
            self.assertEqual(self.signup(WRONG_CODE).data['code'], 'invalid_code')

        self.assertEqual(EmailVerification.objects.get().failed_attempts, 4)
        self.assertEqual(self.signup(CODE).status_code, 201)

    def test_fifth_wrong_attempt_discards_code(self):
        """기능적 설명: 5번 틀린 인증번호의 폐기 확인.

        코드적 해석: 다섯 번째 실패에서 레코드가 삭제되고 이후 맞는 번호도 실패하는지 확인.
        """
        for _ in range(4):
            self.signup(WRONG_CODE)

        self.assertEqual(self.signup(WRONG_CODE).data['code'], 'too_many_attempts')
        self.assertFalse(EmailVerification.objects.exists())
        self.assertEqual(self.signup(CODE).data['code'], 'invalid_code')
        self.assertFalse(User.objects.exists())

    def test_discard_removes_older_codes(self):
        """기능적 설명: 폐기 후 이전 번호가 다시 유효해지지 않는지 확인.

        코드적 해석: 같은 이메일에 이전 번호가 남아 있어도 최신 번호 폐기 시 함께 삭제되는지 확인.
        """
        self.create_code('NEW456')

        self.assertEqual(self.signup(CODE).data['code'], 'invalid_code')
        for _ in range(4):
            self.signup(WRONG_CODE)

        self.assertFalse(EmailVerification.objects.exists())

    def test_new_code_works_after_discard(self):
        """기능적 설명: 인증번호를 다시 받으면 가입할 수 있는지 확인.

        코드적 해석: 폐기 후 새 레코드는 틀린 횟수 0으로 시작해 가입에 성공하는지 확인.
        """
        for _ in range(5):
            self.signup(WRONG_CODE)

        self.assertEqual(self.create_code('NEW456').failed_attempts, 0)
        self.assertEqual(self.signup('NEW456').status_code, 201)

    def test_invalid_input_is_not_counted(self):
        """기능적 설명: 번호를 대조하지 않은 요청이 횟수에서 제외되는지 확인.

        코드적 해석: 다른 항목이 잘못된 요청은 인증번호의 틀린 횟수를 늘리지 않는지 확인.
        """
        response = self.client.post(SIGNUP_URL, {'email': 'new@example.com'}, format='json')

        self.assertEqual(response.data['code'], 'invalid_input')
        self.assertEqual(EmailVerification.objects.get().failed_attempts, 0)

    def test_expired_code_is_discarded(self):
        """기능적 설명: 만료 번호의 폐기 확인.

        코드적 해석: 만료된 번호로 가입하면 expired 응답과 함께 삭제되는지 확인.
        """
        EmailVerification.objects.update(expires_at=timezone.now() - timedelta(seconds=1))

        self.assertEqual(self.signup(CODE).data['code'], 'expired')
        self.assertFalse(EmailVerification.objects.exists())

    def test_verify_email_api_is_removed(self):
        """기능적 설명: 번호를 소모하지 않고 확인하는 경로가 없는지 확인.

        코드적 해석: 삭제한 verify_email 경로가 404인지 확인.
        """
        self.assertEqual(self.client.post('/api/test/verify_email/').status_code, 404)


class VerificationCodeGenerationTests(APITestCase):
    """기능적 설명: 가입 인증번호 생성 규칙의 검증.

    코드적 해석: 인증번호를 지정하지 않고 저장했을 때의 형식과 생성에 쓰는 함수를 확인.
    """

    def test_code_format(self):
        """기능적 설명: 인증번호 형식 유지 확인.

        코드적 해석: 저장된 번호가 영문 대문자와 숫자 6자리인지 정규식으로 확인.
        """
        verification = EmailVerification.objects.create(email='new@example.com')

        self.assertRegex(verification.verification_code, r'\A[A-Z0-9]{6}\Z')

    def test_code_uses_secrets(self):
        """기능적 설명: 보안용 난수로 인증번호를 만드는지 확인.

        코드적 해석: secrets.choice를 고정값을 반환하도록 바꾸고 6번 호출되어 번호가 만들어지는지 확인.
        """
        with mock.patch('apps.auth.models.secrets.choice', return_value='Q') as choice:
            verification = EmailVerification.objects.create(email='new@example.com')

        self.assertEqual(verification.verification_code, 'QQQQQQ')
        self.assertEqual(choice.call_count, 6)
