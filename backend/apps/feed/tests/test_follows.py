# 팔로우, 언팔로우와 프로필 요약 테스트
from django.core.cache import cache
from rest_framework.test import APIClient, APITestCase

from apps.auth.models import User

from ..models import Follow, Post

LOGIN_URL = '/api/test/login/'
ME_URL = '/api/test/me/'
PASSWORD = 'Old-pass1!'
FRONTEND_ORIGIN = 'http://localhost:3000'


def follow_url(user_code):
    """기능적 설명: 팔로우 API 주소 생성.

    코드적 해석: 유저코드를 경로에 넣어 반환.

    Args:
        user_code: 대상 유저코드.

    Returns:
        팔로우 API 주소.
    """
    return f'/api/test/users/{user_code}/follow/'


def profile_url(user_code):
    """기능적 설명: 프로필 요약 API 주소 생성.

    코드적 해석: 유저코드를 경로에 넣어 반환.

    Args:
        user_code: 조회할 유저코드.

    Returns:
        프로필 요약 API 주소.
    """
    return f'/api/test/users/{user_code}/profile/'


class FollowTests(APITestCase):
    """기능적 설명: 팔로우와 언팔로우 API의 검증.

    코드적 해석: 정상 처리, 중복 요청, 자기 자신과 없는 회원, 로그인과 CSRF 권한을 확인한다.
    """

    def setUp(self):
        """기능적 설명: 로그인한 회원과 대상 회원 준비.

        코드적 해석: 회원 두 명을 만들고 한 명으로 로그인해 CSRF 토큰을 받는다.
        """
        cache.clear()
        self.member = User.objects.create_user(
            email='member@example.com', nickname='tester', username='홍길동', password=PASSWORD,
        )
        self.target = User.objects.create_user(
            email='target@example.com', nickname='target', username='김철수', password=PASSWORD,
        )
        self.client = APIClient(enforce_csrf_checks=True)
        self.client.post(LOGIN_URL, {'email': 'member@example.com', 'password': PASSWORD}, format='json')
        self.token = self.client.get(ME_URL).data['csrf_token']

    def request(self, method, user_code):
        """기능적 설명: 화면과 같은 방식의 팔로우 관련 요청.

        코드적 해석: CSRF 토큰과 프론트엔드 출처를 담아 지정한 방식으로 요청.

        Args:
            method: 'post' 또는 'delete'.
            user_code: 대상 유저코드.

        Returns:
            팔로우 API의 응답.
        """
        return getattr(self.client, method)(
            follow_url(user_code), HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

    def test_follow_and_unfollow(self):
        """기능적 설명: 정상 팔로우와 언팔로우 확인.

        코드적 해석: 팔로우 후 관계와 팔로워 수, 언팔로우 후 관계 삭제 확인.
        """
        response = self.request('post', self.target.user_code)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['is_following'])
        self.assertEqual(response.data['follower_count'], 1)
        self.assertTrue(Follow.objects.filter(follower=self.member, following=self.target).exists())

        response = self.request('delete', self.target.user_code)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data['is_following'])
        self.assertEqual(response.data['follower_count'], 0)
        self.assertEqual(Follow.objects.count(), 0)

    def test_repeated_requests_are_harmless(self):
        """기능적 설명: 같은 요청을 반복해도 오류가 없고 중복 저장되지 않는지 확인.

        코드적 해석: 팔로우를 두 번, 언팔로우를 두 번 보내 모두 200이고 관계가 하나뿐인지 확인.
        """
        self.request('post', self.target.user_code)
        self.assertEqual(self.request('post', self.target.user_code).status_code, 200)
        self.assertEqual(Follow.objects.count(), 1)

        self.request('delete', self.target.user_code)
        self.assertEqual(self.request('delete', self.target.user_code).status_code, 200)

    def test_member_number_cannot_be_followed(self):
        """기능적 설명: 회원 번호로는 팔로우할 수 없는지 확인.

        코드적 해석: 실제 회원 번호로 요청하면 404이고 저장되지 않는지 확인.
        """
        response = self.request('post', str(self.target.pk))

        self.assertEqual(response.status_code, 404)
        self.assertEqual(Follow.objects.count(), 0)

    def test_cannot_follow_self(self):
        """기능적 설명: 자기 자신 팔로우 거부 확인.

        코드적 해석: 400과 오류 코드, 저장되지 않음 확인.
        """
        response = self.request('post', self.member.user_code)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'cannot_follow_self')
        self.assertEqual(Follow.objects.count(), 0)

    def test_unknown_user_returns_404(self):
        """기능적 설명: 없는 회원 팔로우는 404인지 확인.

        코드적 해석: 존재하지 않는 번호로 요청.
        """
        self.assertEqual(self.request('post', 'ZZZZZZZZZZ').status_code, 404)

    def test_login_is_required(self):
        """기능적 설명: 비로그인 팔로우 차단 확인.

        코드적 해석: 로그인하지 않은 클라이언트의 요청이 401이고 저장되지 않는지 확인.
        """
        response = APIClient().post(follow_url(self.target.user_code))

        self.assertEqual(response.status_code, 401)
        self.assertEqual(Follow.objects.count(), 0)

    def test_csrf_token_is_required(self):
        """기능적 설명: CSRF 토큰 없는 팔로우 차단 확인.

        코드적 해석: 토큰 없이 요청하면 403이고 저장되지 않는지 확인.
        """
        response = self.client.post(follow_url(self.target.user_code), HTTP_ORIGIN=FRONTEND_ORIGIN)

        self.assertEqual(response.status_code, 403)
        self.assertEqual(Follow.objects.count(), 0)


class UserProfileTests(APITestCase):
    """기능적 설명: 프로필 요약 API의 검증.

    코드적 해석: 개인정보 비노출, 수치 계산, 조회자별 게시글 수와 팔로우 여부를 확인한다.
    """

    def setUp(self):
        """기능적 설명: 회원과 관계, 게시글 준비.

        코드적 해석: 작성자 한 명을 팔로워 한 명이 팔로우하고, 작성자는 전체 공개와 팔로워 공개 글을 하나씩 쓴다.
        """
        cache.clear()
        self.author = User.objects.create_user(
            email='author@example.com', nickname='author', username='홍길동', password=PASSWORD,
        )
        self.follower = User.objects.create_user(
            email='follower@example.com', nickname='follower', username='김철수', password=PASSWORD,
        )
        Follow.objects.create(follower=self.follower, following=self.author)
        Post.objects.create(author=self.author, content='전체', visibility='public')
        Post.objects.create(author=self.author, content='팔로워', visibility='followers')

    def login(self, email):
        """기능적 설명: 지정한 회원으로 로그인한 클라이언트 준비.

        코드적 해석: 로그인 요청 후 세션이 담긴 클라이언트를 반환.

        Args:
            email: 로그인할 회원의 이메일.

        Returns:
            로그인한 클라이언트.
        """
        client = APIClient()
        client.post(LOGIN_URL, {'email': email, 'password': PASSWORD}, format='json')
        return client

    def test_anonymous_view(self):
        """기능적 설명: 비로그인 조회 확인.

        코드적 해석: 이메일 등이 없고, 게시글 수는 전체 공개 글만 세며, 팔로우 여부는 False인지 확인.
        """
        response = APIClient().get(profile_url(self.author.user_code))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(set(response.data['user']), {'id', 'user_code', 'nickname', 'profile_image_url'})
        self.assertEqual(response.data['post_count'], 1)
        self.assertEqual(response.data['follower_count'], 1)
        self.assertEqual(response.data['following_count'], 0)
        self.assertFalse(response.data['is_me'])
        self.assertFalse(response.data['is_following'])

    def test_follower_view(self):
        """기능적 설명: 팔로워의 조회 확인.

        코드적 해석: 팔로워 공개 글까지 세고 팔로우 중으로 표시되는지 확인.
        """
        response = self.login('follower@example.com').get(profile_url(self.author.user_code))

        self.assertEqual(response.data['post_count'], 2)
        self.assertTrue(response.data['is_following'])
        self.assertFalse(response.data['is_me'])

    def test_own_profile_view(self):
        """기능적 설명: 본인 프로필 조회 확인.

        코드적 해석: 본인 글을 모두 세고 is_me가 True인지 확인.
        """
        response = self.login('author@example.com').get(profile_url(self.author.user_code))

        self.assertEqual(response.data['post_count'], 2)
        self.assertTrue(response.data['is_me'])

    def test_unknown_user_returns_404(self):
        """기능적 설명: 없는 회원의 프로필은 404인지 확인.

        코드적 해석: 존재하지 않는 번호로 조회.
        """
        self.assertEqual(APIClient().get(profile_url('ZZZZZZZZZZ')).status_code, 404)

    def test_member_number_and_malformed_codes_return_404(self):
        """기능적 설명: 회원 번호나 형식이 틀린 코드로는 조회되지 않는지 확인.

        코드적 해석: 실제 회원 번호, 짧은 문자열, 한 글자 모자란 코드로 조회해 모두 404인지 확인.
        """
        for value in (str(self.author.pk), 'abc', self.author.user_code[:-1]):
            with self.subTest(value=value):
                self.assertEqual(APIClient().get(profile_url(value)).status_code, 404)
