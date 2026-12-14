# 프로필 사진 변경, 삭제 테스트
import shutil
import tempfile
from io import BytesIO
from pathlib import Path
from unittest.mock import patch

from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework.test import APIClient, APITestCase

from ..models import User
from ..profile.throttles import ProfileImageThrottle

LOGIN_URL = '/api/test/login/'
ME_URL = '/api/test/me/'
IMAGE_URL = '/api/test/profile/image/'
PASSWORD = 'Old-pass1!'
FRONTEND_ORIGIN = 'http://localhost:3000'


def make_upload(size=(800, 600), image_format='JPEG', mode='RGB', **save_options):
    """기능적 설명: 테스트에 사용할 사진 파일 생성.

    코드적 해석: 메모리에 지정한 크기와 형식의 이미지를 만들어 업로드 객체로 반환.

    Args:
        size: 이미지의 (가로, 세로) 픽셀 크기.
        image_format: 저장할 이미지 형식 이름. 예: 'JPEG'.
        mode: 이미지 색상 모드. 예: 'RGB'.
        **save_options: 이미지 저장 시 함께 전달할 추가 옵션.

    Returns:
        업로드 요청에 담을 수 있는 파일 객체.
    """
    buffer = BytesIO()
    Image.new(mode, size).save(buffer, format=image_format, **save_options)
    return SimpleUploadedFile('photo.jpg', buffer.getvalue())


class ProfileImageTests(APITestCase):
    """기능적 설명: 프로필 사진 API의 검증.

    코드적 해석: 임시 저장 폴더와 CSRF 검사를 켠 클라이언트로 저장 결과, 거부 조건, 권한을 확인.
    """

    def setUp(self):
        """기능적 설명: 실제 업로드 폴더를 건드리지 않는 로그인 상태 준비.

        코드적 해석: 테스트별 임시 MEDIA_ROOT를 지정하고 회원 두 명 중 한 명으로 로그인해 CSRF 토큰을 받음.
        """
        cache.clear()
        self.media_root = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.media_root)
        media_settings = override_settings(MEDIA_ROOT=self.media_root)
        media_settings.enable()
        self.addCleanup(media_settings.disable)

        self.member = User.objects.create_user(
            email='member@example.com', nickname='tester', username='홍길동', password=PASSWORD,
        )
        self.other = User.objects.create_user(
            email='other@example.com', nickname='other', username='김철수', password=PASSWORD,
        )
        self.client = APIClient(enforce_csrf_checks=True)
        self.client.post(LOGIN_URL, {'email': 'member@example.com', 'password': PASSWORD}, format='json')
        self.token = self.client.get(ME_URL).data['csrf_token']

    def upload(self, image, **extra):
        """기능적 설명: 화면과 같은 방식의 사진 업로드.

        코드적 해석: CSRF 토큰과 프론트엔드 출처를 담아 multipart 업로드 요청.

        Args:
            image: 업로드할 파일 객체.
            **extra: 요청 본문에 함께 담을 추가 항목.

        Returns:
            사진 변경 API의 응답.
        """
        return self.client.post(
            IMAGE_URL, {'image': image, **extra}, format='multipart',
            HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

    def remove(self):
        """기능적 설명: 화면과 같은 방식의 사진 삭제.

        코드적 해석: CSRF 토큰과 프론트엔드 출처를 담아 삭제 요청.
        """
        return self.client.delete(IMAGE_URL, HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN)

    def stored_files(self):
        """기능적 설명: 저장되거나 남은 파일 확인.

        코드적 해석: 임시 저장 폴더 안의 모든 파일 경로를 수집.

        Returns:
            파일 경로 목록.
        """
        return [path for path in self.media_root.rglob('*') if path.is_file()]

    def test_upload(self):
        """기능적 설명: 정상 업로드 확인.

        코드적 해석: 업로드 후 응답 주소, DB 경로, 저장 파일의 형식과 크기를 확인.
        """
        response = self.upload(make_upload())

        self.assertEqual(response.status_code, 200)
        self.member.refresh_from_db()
        self.assertRegex(self.member.profile_image.name, r'^profile/[0-9a-f]{32}\.webp$')
        expected_url = f'http://testserver/media/{self.member.profile_image.name}'
        self.assertEqual(response.data['user']['profile_image_url'], expected_url)
        self.assertEqual(self.client.get(ME_URL).data['user']['profile_image_url'], expected_url)
        with Image.open(self.member.profile_image.path) as saved:
            self.assertEqual((saved.format, saved.size), ('WEBP', (512, 512)))

    def test_small_image_is_not_enlarged(self):
        """기능적 설명: 작은 사진을 억지로 확대하지 않는지 확인.

        코드적 해석: 512px보다 작은 사진은 짧은 변 크기의 정사각형으로 저장되는지 확인.
        """
        self.upload(make_upload(size=(300, 200), image_format='PNG', mode='RGBA'))

        self.member.refresh_from_db()
        with Image.open(self.member.profile_image.path) as saved:
            self.assertEqual((saved.size, saved.mode), ((200, 200), 'RGBA'))

    def test_metadata_is_removed(self):
        """기능적 설명: 촬영 위치 같은 개인정보 제거 확인.

        코드적 해석: EXIF가 담긴 사진을 올린 뒤 저장 파일에 EXIF가 없는지 확인.
        """
        exif = Image.Exif()
        exif[0x010F] = 'camera-maker'

        self.upload(make_upload(exif=exif))

        self.member.refresh_from_db()
        with Image.open(self.member.profile_image.path) as saved:
            self.assertEqual(len(saved.getexif()), 0)

    def test_replacing_removes_old_file(self):
        """기능적 설명: 교체 시 이전 파일 삭제 확인.

        코드적 해석: 두 번 업로드한 뒤 파일이 새 것 하나만 남는지 확인.
        """
        self.upload(make_upload())
        self.upload(make_upload())

        self.member.refresh_from_db()
        self.assertEqual(self.stored_files(), [Path(self.member.profile_image.path)])

    def test_delete(self):
        """기능적 설명: 정상 삭제 확인.

        코드적 해석: 삭제 후 DB 값, 파일, 응답 주소가 비는지 확인하고 다시 삭제해도 성공하는지 확인.
        """
        self.upload(make_upload())

        response = self.remove()

        self.assertEqual(response.status_code, 200)
        self.assertIsNone(response.data['user']['profile_image_url'])
        self.member.refresh_from_db()
        self.assertEqual(self.member.profile_image.name, '')
        self.assertEqual(self.stored_files(), [])
        self.assertEqual(self.remove().status_code, 200)

    def test_invalid_files_are_rejected(self):
        """기능적 설명: 허용하지 않는 파일 거부 확인.

        코드적 해석: 이미지가 아닌 내용, SVG, GIF, 잘린 파일이 모두 400인지 확인.
        """
        truncated = make_upload().read()[:200]
        uploads = (
            SimpleUploadedFile('photo.jpg', b'not an image'),
            SimpleUploadedFile('photo.svg', b'<svg xmlns="http://www.w3.org/2000/svg"/>'),
            make_upload(image_format='GIF'),
            SimpleUploadedFile('photo.jpg', truncated),
        )

        for upload in uploads:
            response = self.upload(upload)
            self.assertEqual((response.status_code, response.data['code']), (400, 'invalid_image'))
        self.assertEqual(self.stored_files(), [])

    def test_missing_and_oversized_files_are_rejected(self):
        """기능적 설명: 입력 누락과 용량 경계 확인.

        코드적 해석: 파일 없음과 15MB 초과가 각각의 오류 코드로 거부되는지 확인.
        """
        missing = self.upload('')
        oversized = self.upload(SimpleUploadedFile('photo.jpg', b'0' * (15 * 1024 * 1024 + 1)))

        self.assertEqual((missing.status_code, missing.data['code']), (400, 'file_required'))
        self.assertEqual((oversized.status_code, oversized.data['code']), (400, 'file_too_large'))

    def test_file_at_size_limit_is_accepted(self):
        """기능적 설명: 용량 상한값 허용 확인.

        코드적 해석: 정상 사진 뒤에 빈 바이트를 붙여 정확히 15MB로 만든 파일이 저장되는지 확인.
        """
        content = make_upload().read()
        padded = content + b'0' * (15 * 1024 * 1024 - len(content))

        response = self.upload(SimpleUploadedFile('photo.jpg', padded))

        self.assertEqual(response.status_code, 200)

    def test_too_many_pixels_are_rejected(self):
        """기능적 설명: 지나치게 큰 해상도 거부 확인.

        코드적 해석: 픽셀 상한을 낮춘 상태에서 업로드가 거부되는지 확인.
        """
        with patch('apps.auth.profile.serializers.MAX_PIXELS', 800 * 600 - 1):
            response = self.upload(make_upload())

        self.assertEqual((response.status_code, response.data['code']), (400, 'invalid_image'))

    def test_only_own_image_changes(self):
        """기능적 설명: 남의 프로필 사진 변경 차단 확인.

        코드적 해석: 다른 회원 번호를 함께 보내도 로그인한 본인만 바뀌는지 확인.
        """
        self.upload(make_upload(), id=self.other.pk)

        self.other.refresh_from_db()
        self.member.refresh_from_db()
        self.assertEqual(self.other.profile_image.name, '')
        self.assertNotEqual(self.member.profile_image.name, '')

    def test_requires_login(self):
        """기능적 설명: 비로그인 권한 확인.

        코드적 해석: 로그인하지 않은 업로드와 삭제가 401인지 확인.
        """
        client = APIClient()

        self.assertEqual(client.post(IMAGE_URL, {'image': make_upload()}, format='multipart').status_code, 401)
        self.assertEqual(client.delete(IMAGE_URL).status_code, 401)

    def test_requires_csrf_token(self):
        """기능적 설명: CSRF 검사 확인.

        코드적 해석: 토큰 없는 업로드와 삭제가 403인지 확인.
        """
        upload = self.client.post(
            IMAGE_URL, {'image': make_upload()}, format='multipart', HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

        self.assertEqual(upload.status_code, 403)
        self.assertEqual(self.client.delete(IMAGE_URL, HTTP_ORIGIN=FRONTEND_ORIGIN).status_code, 403)
        self.assertEqual(self.stored_files(), [])

    def test_requests_are_throttled(self):
        """기능적 설명: 반복 요청 제한 확인.

        코드적 해석: 허용 횟수를 낮추고 초과 요청이 429인지 확인.
        """
        with patch.object(ProfileImageThrottle, 'get_rate', return_value='1/hour'):
            self.assertEqual(self.remove().status_code, 200)
            self.assertEqual(self.remove().status_code, 429)
