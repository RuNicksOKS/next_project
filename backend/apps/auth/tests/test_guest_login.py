# 게스트 로그인과 게스트 권한 테스트
from unittest.mock import patch

from django.conf import settings
from django.core.cache import cache
from rest_framework.test import APIClient, APITestCase

from ..login.throttles import GuestLoginThrottle
from ..models import User

GUEST_LOGIN_URL = '/api/test/guest_login/'
LOGIN_URL = '/api/test/login/'
ME_URL = '/api/test/me/'
PASSWORD = 'Old-pass1!'


class GuestLoginTests(APITestCase):
    """기능적 설명: 게스트 로그인 API의 검증.

    코드적 해석: 게스트 세션 발급, 요청 형식과 횟수 제한, 회원 로그인과의 전환을 확인한다.
    """

    def setUp(self):
        """기능적 설명: 새 브라우저 상태 준비.

        코드적 해석: 요청 횟수 기록을 지우고 CSRF를 검사하는 클라이언트를 만든다.
        """
        cache.clear()
        self.client = APIClient(enforce_csrf_checks=True)

    def enter_as_guest(self):
        """기능적 설명: 화면과 같은 방식의 게스트 로그인 요청.

        코드적 해석: 빈 JSON을 POST로 보낸다.

        Returns:
            게스트 로그인 API의 응답.
        """
        return self.client.post(GUEST_LOGIN_URL, {}, format='json')

    def test_starts_guest_session(self):
        """기능적 설명: 게스트 상태 확인.

        코드적 해석: 게스트 로그인 후 상태 확인 API가 회원 정보 없이 게스트로 응답하고, 세션 유지 시간이 하루인지 확인.
        """
        response = self.enter_as_guest()
        me = self.client.get(ME_URL)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(me.status_code, 200)
        self.assertTrue(me.data['is_guest'])
        self.assertIsNone(me.data['user'])
        self.assertTrue(me.data['csrf_token'])
        self.assertEqual(self.client.session.get_expiry_age(), settings.GUEST_SESSION_AGE)
        self.assertEqual(User.objects.count(), 0)

    def test_requires_json(self):
        """기능적 설명: 외부 폼 전송 거부 확인.

        코드적 해석: 폼 형식과 본문 없는 요청이 415이고 게스트 세션이 생기지 않는지 확인.
        """
        form = self.client.post(GUEST_LOGIN_URL, {'a': 'b'}, format='multipart')
        empty = self.client.generic('POST', GUEST_LOGIN_URL, content_type='text/plain')

        self.assertEqual(form.status_code, 415)
        self.assertEqual(empty.status_code, 415)
        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_member_login_replaces_guest(self):
        """기능적 설명: 게스트에서 회원으로 전환 확인.

        코드적 해석: 게스트 상태에서 로그인하면 회원으로 응답하는지 확인.
        """
        User.objects.create_user(email='member@example.com', nickname='tester', username='홍길동', password=PASSWORD)
        self.enter_as_guest()

        self.client.post(LOGIN_URL, {'email': 'member@example.com', 'password': PASSWORD}, format='json')
        me = self.client.get(ME_URL)

        self.assertFalse(me.data['is_guest'])
        self.assertEqual(me.data['user']['email'], 'member@example.com')

    def test_guest_cannot_use_member_apis(self):
        """기능적 설명: 게스트의 회원 전용 API 거부 확인.

        코드적 해석: 게시글 작성, 수정, 삭제, 팔로우, 프로필 편집, 로그아웃이 모두 401인지 확인.
        """
        member = User.objects.create_user(
            email='member@example.com', nickname='tester', username='홍길동', password=PASSWORD,
        )
        self.enter_as_guest()
        token = self.client.get(ME_URL).data['csrf_token']
        requests = [
            ('post', '/api/test/posts/'),
            ('patch', '/api/test/posts/1/'),
            ('delete', '/api/test/posts/1/'),
            ('post', f'/api/test/users/{member.user_code}/follow/'),
            ('post', '/api/test/profile/image/'),
            ('patch', '/api/test/profile/nickname/'),
            ('post', '/api/test/logout/'),
        ]

        for method, url in requests:
            with self.subTest(method=method, url=url):
                response = getattr(self.client, method)(url, HTTP_X_CSRFTOKEN=token)

                self.assertEqual(response.status_code, 401)

    def test_throttle(self):
        """기능적 설명: 게스트 세션 발급 횟수 제한 확인.

        코드적 해석: 허용 횟수를 1회로 낮추면 두 번째 요청이 429인지 확인.
        """
        with patch.object(GuestLoginThrottle, 'get_rate', return_value='1/min'):
            first = self.enter_as_guest()
            second = self.enter_as_guest()

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 429)
