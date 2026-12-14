# 닉네임 변경 테스트
from unittest.mock import patch

from django.core.cache import cache
from rest_framework.test import APIClient, APITestCase

from ..models import User
from ..profile.throttles import ProfileNicknameThrottle

LOGIN_URL = '/api/test/login/'
ME_URL = '/api/test/me/'
NICKNAME_URL = '/api/test/profile/nickname/'
PASSWORD = 'Old-pass1!'
FRONTEND_ORIGIN = 'http://localhost:3000'


class ProfileNicknameTests(APITestCase):
    """기능적 설명: 닉네임 변경 API의 검증.

    코드적 해석: CSRF 검사를 켠 클라이언트로 저장 결과, 입력 규칙의 경계, 권한을 확인.
    """

    def setUp(self):
        """기능적 설명: 로그인한 브라우저 상태 준비.

        코드적 해석: 회원 두 명 중 한 명으로 로그인해 CSRF 토큰을 받음.
        """
        cache.clear()
        self.member = User.objects.create_user(
            email='member@example.com', nickname='tester', username='홍길동', password=PASSWORD,
        )
        self.other = User.objects.create_user(
            email='other@example.com', nickname='other', username='김철수', password=PASSWORD,
        )
        self.client = APIClient(enforce_csrf_checks=True)
        self.client.post(LOGIN_URL, {'email': 'member@example.com', 'password': PASSWORD}, format='json')
        self.token = self.client.get(ME_URL).data['csrf_token']

    def change(self, data):
        """기능적 설명: 화면과 같은 방식의 닉네임 변경.

        코드적 해석: CSRF 토큰과 프론트엔드 출처를 담아 JSON PATCH 요청.

        Args:
            data: 요청 본문으로 보낼 값.

        Returns:
            닉네임 변경 API의 응답.
        """
        return self.client.patch(
            NICKNAME_URL, data, format='json', HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

    def test_change_nickname(self):
        """기능적 설명: 정상 변경 확인.

        코드적 해석: 변경 후 응답과 DB의 닉네임 확인.
        """
        response = self.change({'nickname': '새닉네임_1'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['user']['nickname'], '새닉네임_1')
        self.member.refresh_from_db()
        self.assertEqual(self.member.nickname, '새닉네임_1')

    def test_length_limits_are_accepted(self):
        """기능적 설명: 길이 경계 허용 확인.

        코드적 해석: 허용 길이의 양 끝인 2자와 20자가 저장되는지 확인.
        """
        for value in ('가나', 'a' * 20):
            self.assertEqual(self.change({'nickname': value}).status_code, 200)

    def test_invalid_nicknames_are_rejected(self):
        """기능적 설명: 잘못된 닉네임 거부 확인.

        코드적 해석: 길이 초과와 미달, 연속 공백과 일반 공백이 아닌 공백 문자, 특수문자, 문자열이 아닌 값, 누락이 400이며 값이 유지되는지 확인.
        """
        values = (
            '', '  ', 'a', ' a ', 'a' * 21, 'a' * 10 + ' ' + 'b' * 10,
            'new  name', 'new\tname', 'new\nname', 'new\u3000\u3000name', 'new \u3000name', '<script>', 123, None,
        )

        for data in [{'nickname': value} for value in values] + [{}]:
            response = self.change(data)
            self.assertEqual((response.status_code, response.data['code']), (400, 'invalid_nickname'), data)
        self.member.refresh_from_db()
        self.assertEqual(self.member.nickname, 'tester')

    def test_spaces_between_words_are_allowed(self):
        """기능적 설명: 띄어쓰기 허용과 자동 정리 확인.

        코드적 해석: 글자 사이 한 칸 공백은 유지되고 앞뒤 공백은 제거되어 저장되는지 확인.
        """
        response = self.change({'nickname': '  새 닉 네임  '})

        self.assertEqual(response.status_code, 200)
        self.member.refresh_from_db()
        self.assertEqual(self.member.nickname, '새 닉 네임')

    def test_full_width_spaces_are_converted(self):
        """기능적 설명: 일본어 키보드의 띄어쓰기 자동 변환 확인.

        코드적 해석: 글자 사이의 전각 공백은 일반 공백으로 저장되고 앞뒤의 전각 공백은 제거되는지 확인.
        """
        response = self.change({'nickname': '\u3000山田\u3000太郎\u3000'})

        self.assertEqual(response.status_code, 200)
        self.member.refresh_from_db()
        self.assertEqual(self.member.nickname, '山田 太郎')

    def test_duplicate_nickname_is_allowed(self):
        """기능적 설명: 가입과 같이 중복 허용 확인.

        코드적 해석: 다른 회원이 쓰는 닉네임으로 변경되는지 확인.
        """
        self.assertEqual(self.change({'nickname': 'other'}).status_code, 200)

    def test_only_own_nickname_changes(self):
        """기능적 설명: 남의 닉네임 변경 차단 확인.

        코드적 해석: 다른 회원 번호를 함께 보내도 로그인한 본인만 바뀌는지 확인.
        """
        self.change({'nickname': 'changed', 'id': self.other.pk})

        self.other.refresh_from_db()
        self.assertEqual(self.other.nickname, 'other')

    def test_requires_login(self):
        """기능적 설명: 비로그인 권한 확인.

        코드적 해석: 로그인하지 않은 요청은 401인지 확인.
        """
        response = APIClient().patch(NICKNAME_URL, {'nickname': 'changed'}, format='json')

        self.assertEqual(response.status_code, 401)

    def test_requires_csrf_token(self):
        """기능적 설명: CSRF 검사 확인.

        코드적 해석: 토큰 없는 요청은 403인지 확인.
        """
        response = self.client.patch(
            NICKNAME_URL, {'nickname': 'changed'}, format='json', HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

        self.assertEqual(response.status_code, 403)

    def test_requests_are_throttled(self):
        """기능적 설명: 반복 요청 제한 확인.

        코드적 해석: 허용 횟수를 낮추고 초과 요청이 429인지 확인.
        """
        with patch.object(ProfileNicknameThrottle, 'get_rate', return_value='1/hour'):
            self.assertEqual(self.change({'nickname': 'first'}).status_code, 200)
            self.assertEqual(self.change({'nickname': 'second'}).status_code, 429)
