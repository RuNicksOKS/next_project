# 유저코드 부여 테스트
import importlib
from unittest.mock import patch

from django.apps import apps
from django.core.cache import cache
from django.db import IntegrityError, transaction
from rest_framework.test import APIClient, APITestCase

from ..models import USER_CODE_ALPHABET, USER_CODE_LENGTH, EmailVerification, User

SIGNUP_URL = '/api/test/signup/'
PASSWORD = 'Old-pass1!'


def create_member(email):
    """기능적 설명: 테스트용 회원 생성.

    코드적 해석: 이메일만 달리해 회원 매니저로 회원을 만든다.

    Args:
        email: 회원 이메일.

    Returns:
        저장된 회원.
    """
    return User.objects.create_user(email=email, nickname='tester', username='홍길동', password=PASSWORD)


class UserCodeTests(APITestCase):
    """기능적 설명: 유저코드 부여 규칙의 검증.

    코드적 해석: 형식, 고유성, 재생성, 변경 불가, 마이그레이션의 일괄 부여를 확인한다.
    """

    def setUp(self):
        """기능적 설명: 테스트마다 캐시를 비운다.

        코드적 해석: 요청 횟수 제한 기록을 초기화한다.
        """
        cache.clear()

    def test_code_is_assigned_with_valid_format(self):
        """기능적 설명: 회원 생성 시 코드가 부여되는지 확인.

        코드적 해석: 길이가 10이고 허용된 문자로만 이루어졌는지 확인.
        """
        member = create_member('a@example.com')

        self.assertEqual(len(member.user_code), USER_CODE_LENGTH)
        self.assertTrue(set(member.user_code) <= set(USER_CODE_ALPHABET))

    def test_superuser_also_gets_code(self):
        """기능적 설명: 관리자 계정에도 코드가 부여되는지 확인.

        코드적 해석: create_superuser로 만든 계정의 코드 확인.
        """
        admin = User.objects.create_superuser(
            email='admin@example.com', nickname='admin', username='관리자', password=PASSWORD,
        )

        self.assertEqual(len(admin.user_code), USER_CODE_LENGTH)

    def test_codes_are_unique_per_member(self):
        """기능적 설명: 회원마다 코드가 다른지 확인.

        코드적 해석: 회원 20명의 코드가 모두 다른지 확인.
        """
        codes = {create_member(f'm{index}@example.com').user_code for index in range(20)}

        self.assertEqual(len(codes), 20)

    def test_duplicate_code_is_regenerated(self):
        """기능적 설명: 이미 쓰인 코드가 나오면 다시 만드는지 확인.

        코드적 해석: 생성 함수가 첫 회원과 같은 코드를 한 번 더 내놓도록 하고, 두 번째 회원이 다른 코드를 받는지 확인.
        """
        first = create_member('first@example.com')

        with patch('apps.auth.models.generate_user_code', side_effect=[first.user_code, 'ZZZZZZZZZZ']):
            second = create_member('second@example.com')

        self.assertEqual(second.user_code, 'ZZZZZZZZZZ')

    def test_code_does_not_change_on_resave(self):
        """기능적 설명: 다시 저장해도 코드가 바뀌지 않는지 확인.

        코드적 해석: 일부 항목만 저장하는 경우를 포함해 저장 전후의 코드 비교.
        """
        member = create_member('a@example.com')
        original = member.user_code

        member.nickname = 'changed'
        member.save()
        member.save(update_fields=['nickname'])
        member.refresh_from_db()

        self.assertEqual(member.user_code, original)

    def test_database_rejects_duplicate_code(self):
        """기능적 설명: DB가 같은 코드를 거부하는지 확인.

        코드적 해석: 이미 쓰인 코드를 다른 회원에게 직접 저장하면 무결성 오류가 나는지 확인.
        """
        first = create_member('first@example.com')
        second = create_member('second@example.com')

        with self.assertRaises(IntegrityError), transaction.atomic():
            User.objects.filter(pk=second.pk).update(user_code=first.user_code)

    def test_signup_assigns_code_and_ignores_requested_code(self):
        """기능적 설명: 가입 시 코드가 부여되고, 요청으로 코드를 지정할 수 없는지 확인.

        코드적 해석: 인증번호를 발급해 둔 뒤 user_code를 함께 담아 가입하면, 201이고 서버가 만든 코드가 저장되는지 확인.
        """
        EmailVerification.objects.create(email='new@example.com', verification_code='123456')

        response = APIClient().post(SIGNUP_URL, {
            'email': 'new@example.com', 'password': PASSWORD, 'confirmPassword': PASSWORD,
            'username': '홍길동', 'nickname': 'newbie', 'gender': 'male', 'birthDate': '2000-01-01',
            'country': 'KR', 'phone': '01012345678', 'verification_code': '123456',
            'user_code': 'HACKED1234',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        saved = User.objects.get(email='new@example.com').user_code
        self.assertEqual(len(saved), USER_CODE_LENGTH)
        self.assertNotEqual(saved, 'HACKED1234')

    def test_migration_assigns_codes_to_existing_members(self):
        """기능적 설명: 마이그레이션의 일괄 부여 로직 확인.

        코드적 해석: 코드를 비운 기존 회원과 이미 코드가 있는 회원을 만들어 일괄 부여 함수를 실행하고,
        비어 있던 회원에게만 다른 코드가 생기고 기존 코드는 유지되는지 확인.
        """
        migration = importlib.import_module('apps.auth.migrations.0008_user_user_code')
        kept = create_member('kept@example.com')
        empty_a = create_member('a@example.com')
        # unique 제약 때문에 빈 값은 한 명만 가능
        User.objects.filter(pk=empty_a.pk).update(user_code='')
        kept_code = kept.user_code

        migration.assign_user_codes(apps, None)

        empty_a.refresh_from_db()
        kept.refresh_from_db()
        self.assertEqual(len(empty_a.user_code), USER_CODE_LENGTH)
        self.assertNotEqual(empty_a.user_code, kept.user_code)
        self.assertEqual(kept.user_code, kept_code)
