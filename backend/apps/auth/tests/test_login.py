# 로그인 및 로그인 상태 확인 테스트
from django.conf import settings
from django.core.cache import cache
from rest_framework.test import APITestCase

from ..models import User, PasswordResetToken

LOGIN_URL = '/api/test/login/'
ME_URL = '/api/test/me/'
RESET_URL = '/api/test/reset_password/'
EMAIL = 'member@example.com'
PASSWORD = 'Old-pass1!'
NEW_PASSWORD = 'New-pass1!'


class LoginTests(APITestCase):
    """기능적 설명: 로그인 유지 기능의 검증.

    코드적 해석: 로그인 API의 응답, 세션 생성과 해제, 횟수 제한을 확인.
    """

    def setUp(self):
        """기능적 설명: 로그인 테스트의 공통 준비.

        코드적 해석: 횟수 제한 캐시를 비우고 회원 한 명 생성.
        """
        cache.clear()
        self.user = User.objects.create_user(
            email=EMAIL, nickname='tester', username='홍길동', password=PASSWORD,
        )

    def login(self, password=PASSWORD, **extra):
        """기능적 설명: 반복되는 로그인 요청 도우미.

        코드적 해석: 기본 회원 이메일과 주어진 비밀번호로 JSON 로그인 요청.

        Args:
            password: 로그인 요청에 담을 비밀번호. 기본값은 올바른 비밀번호.
            **extra: 요청에 함께 전달할 헤더 등 추가 인자.

        Returns:
            로그인 API의 응답.
        """
        return self.client.post(LOGIN_URL, {'email': EMAIL, 'password': password}, format='json', **extra)

    def test_login_keeps_member_logged_in(self):
        """기능적 설명: 로그인 상태가 다음 요청에도 유지되는지 확인.

        코드적 해석: 로그인 후 상태 확인 API의 회원 항목과 토큰 확인.
        """
        self.assertEqual(self.login().status_code, 200)

        response = self.client.get(ME_URL)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['user'], {
            'id': self.user.id, 'user_code': self.user.user_code, 'email': EMAIL, 'nickname': 'tester', 'username': '홍길동',
            'profile_image_url': None,
        })
        self.assertTrue(response.data['csrf_token'])
        self.assertIn('no-store', response['Cache-Control'])

    def test_session_cookie_attributes(self):
        """기능적 설명: 2주 유지와 쿠키 보호 설정 확인.

        코드적 해석: 세션 쿠키의 유지 시간과 HttpOnly, SameSite 속성 확인.
        """
        cookie = self.login().cookies[settings.SESSION_COOKIE_NAME]

        self.assertEqual(int(cookie['max-age']), 60 * 60 * 24 * 14)
        self.assertTrue(cookie['httponly'])
        self.assertEqual(cookie['samesite'], 'Lax')

    def test_login_replaces_existing_session_key(self):
        """기능적 설명: 미리 심어 둔 세션으로 로그인 상태를 가로챌 수 없는지 확인.

        코드적 해석: 로그인 전에 만든 세션 키가 로그인 후 바뀌는지 확인.
        """
        session = self.client.session
        session['planted'] = True
        session.save()
        old_key = session.session_key

        self.login()

        self.assertNotEqual(self.client.session.session_key, old_key)
        self.assertNotIn('planted', self.client.session)

    def test_wrong_password_does_not_log_in(self):
        """기능적 설명: 실패한 로그인이 세션을 만들지 않는지 확인.

        코드적 해석: 틀린 비밀번호는 401이며 이후 상태 확인도 401인지 확인.
        """
        self.assertEqual(self.login('Wrong-pass1!').status_code, 401)
        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_invalid_input(self):
        """기능적 설명: 잘못된 입력 처리 확인.

        코드적 해석: 빈 값과 객체가 아닌 본문은 400인지 확인.
        """
        self.assertEqual(self.login('').status_code, 400)
        self.assertEqual(self.client.post(LOGIN_URL, ['x'], format='json').status_code, 400)

    def test_form_post_is_rejected(self):
        """기능적 설명: 다른 사이트의 폼 전송을 통한 로그인 차단 확인.

        코드적 해석: 폼 형식의 로그인 요청은 415로 거절되고 세션이 생기지 않는지 확인.
        """
        response = self.client.post(LOGIN_URL, {'email': EMAIL, 'password': PASSWORD}, format='multipart')

        self.assertEqual(response.status_code, 415)
        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_login_is_limited_to_five_per_minute(self):
        """기능적 설명: 로그인 시도 제한의 경계값 확인.

        코드적 해석: 다섯 번 실패한 뒤에는 맞는 비밀번호와 위조한 X-Forwarded-For도 429인지 확인.
        """
        for _ in range(5):
            self.assertEqual(self.login('Wrong-pass1!').status_code, 401)

        response = self.login(HTTP_X_FORWARDED_FOR='203.0.113.9')

        self.assertEqual(response.status_code, 429)
        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_current_user_requires_login(self):
        """기능적 설명: 비로그인 접근 차단 확인.

        코드적 해석: 로그인하지 않은 상태 확인 요청은 401인지 확인.
        """
        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_deleted_member_is_logged_out(self):
        """기능적 설명: 없어진 계정의 로그인 해제 확인.

        코드적 해석: 로그인한 회원을 삭제하면 상태 확인이 401인지 확인.
        """
        self.login()
        self.user.delete()

        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_password_reset_ends_existing_login(self):
        """기능적 설명: 비밀번호 재설정 시 기존 로그인이 풀리는지 확인.

        코드적 해석: 로그인 상태에서 재설정 API로 비밀번호를 바꾼 뒤 상태 확인이 401인지 확인.
        """
        self.login()
        reset_token = PasswordResetToken.objects.create(email=EMAIL)

        response = self.client.post(RESET_URL, {
            'token': reset_token.token,
            'new_password': NEW_PASSWORD,
            'confirm_password': NEW_PASSWORD,
        }, format='json')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get(ME_URL).status_code, 401)
