# 로그아웃 테스트
from django.core.cache import cache
from rest_framework.test import APIClient, APITestCase

from ..models import User

LOGIN_URL = '/api/test/login/'
LOGOUT_URL = '/api/test/logout/'
ME_URL = '/api/test/me/'
PASSWORD = 'Old-pass1!'
FRONTEND_ORIGIN = 'http://localhost:3000'


class LogoutTests(APITestCase):
    """기능적 설명: 로그아웃과 요청 위조 방지의 검증.

    코드적 해석: CSRF 검사를 켠 클라이언트로 로그아웃의 토큰, 출처, 권한 검사를 확인.
    """

    def setUp(self):
        """기능적 설명: 로그인한 브라우저 상태 준비.

        코드적 해석: 회원을 만들고 로그인한 뒤 상태 확인 API에서 CSRF 토큰을 받음.
        """
        cache.clear()
        User.objects.create_user(
            email='member@example.com', nickname='tester', username='홍길동', password=PASSWORD,
        )
        self.client = APIClient(enforce_csrf_checks=True)
        self.client.post(LOGIN_URL, {'email': 'member@example.com', 'password': PASSWORD}, format='json')
        self.token = self.client.get(ME_URL).data['csrf_token']

    def test_logout(self):
        """기능적 설명: 정상 로그아웃 확인.

        코드적 해석: 프론트엔드 출처와 토큰을 보낸 로그아웃 후 상태 확인이 401인지 확인.
        """
        response = self.client.post(LOGOUT_URL, HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_logout_without_token_is_rejected(self):
        """기능적 설명: CSRF 검사 확인.

        코드적 해석: 토큰 없는 요청은 403이며 로그인이 유지되는지 확인.
        """
        response = self.client.post(LOGOUT_URL, HTTP_ORIGIN=FRONTEND_ORIGIN)

        self.assertEqual(response.status_code, 403)
        self.assertEqual(self.client.get(ME_URL).status_code, 200)

    def test_logout_from_unknown_origin_is_rejected(self):
        """기능적 설명: 다른 사이트에서 보낸 요청 차단 확인.

        코드적 해석: 허용 목록에 없는 출처는 토큰이 맞아도 403인지 확인.
        """
        response = self.client.post(LOGOUT_URL, HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN='http://evil.example')

        self.assertEqual(response.status_code, 403)
        self.assertEqual(self.client.get(ME_URL).status_code, 200)

    def test_logout_requires_login(self):
        """기능적 설명: 비로그인 권한 확인.

        코드적 해석: 로그인하지 않은 클라이언트의 로그아웃은 401인지 확인.
        """
        self.assertEqual(APIClient().post(LOGOUT_URL).status_code, 401)

    def test_logout_rejects_get(self):
        """기능적 설명: 링크나 이미지 주소만으로 로그아웃되지 않는지 확인.

        코드적 해석: GET 요청은 405인지 확인.
        """
        self.assertEqual(self.client.get(LOGOUT_URL).status_code, 405)
        self.assertEqual(self.client.get(ME_URL).status_code, 200)
