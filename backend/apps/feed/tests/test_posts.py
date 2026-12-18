# 게시글 작성과 회원별 게시글 목록 테스트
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

from apps.auth.models import User

from ..models import Follow, Post, PostImage
from ..posts.serializers import MAX_CONTENT_LENGTH, MAX_IMAGE_COUNT
from ..posts.throttles import PostCreateThrottle, PostModifyThrottle

LOGIN_URL = '/api/test/login/'
ME_URL = '/api/test/me/'
POSTS_URL = '/api/test/posts/'
FEED_URL = '/api/test/feed/'
PASSWORD = 'Old-pass1!'
FRONTEND_ORIGIN = 'http://localhost:3000'


def user_posts_url(user_code):
    """기능적 설명: 회원별 게시글 목록 주소 생성.

    코드적 해석: 유저코드를 경로에 넣어 반환.

    Args:
        user_code: 유저코드.

    Returns:
        목록 API 주소.
    """
    return f'/api/test/users/{user_code}/posts/'


def make_upload(name='photo.jpg', size=(800, 600), image_format='JPEG'):
    """기능적 설명: 테스트에 사용할 사진 파일 생성.

    코드적 해석: 메모리에 지정한 크기와 형식의 이미지를 만들어 업로드 객체로 반환.

    Args:
        name: 업로드 파일 이름.
        size: 이미지의 (가로, 세로) 픽셀 크기.
        image_format: 저장할 이미지 형식 이름.

    Returns:
        업로드 요청에 담을 수 있는 파일 객체.
    """
    buffer = BytesIO()
    Image.new('RGB', size).save(buffer, format=image_format)
    return SimpleUploadedFile(name, buffer.getvalue())


def login(email):
    """기능적 설명: 화면과 같은 방식으로 로그인한 클라이언트 준비.

    코드적 해석: CSRF 검사를 켠 클라이언트로 로그인하고 CSRF 토큰을 함께 반환.

    Args:
        email: 로그인할 회원의 이메일.

    Returns:
        (클라이언트, CSRF 토큰) 튜플.
    """
    client = APIClient(enforce_csrf_checks=True)
    client.post(LOGIN_URL, {'email': email, 'password': PASSWORD}, format='json')
    return client, client.get(ME_URL).data['csrf_token']


class FeedTestCase(APITestCase):
    """기능적 설명: 피드 테스트가 함께 쓰는 준비 작업.

    코드적 해석: 업로드 파일을 임시 폴더에 저장하고, 회원 세 명(작성자, 팔로워, 낯선 회원)을 만든다.
    """

    def setUp(self):
        """기능적 설명: 테스트마다 깨끗한 환경 준비.

        코드적 해석: 캐시를 비우고 임시 저장소를 지정한 뒤 회원 세 명을 만든다.
        """
        cache.clear()
        self.media_root = tempfile.mkdtemp()
        override = override_settings(MEDIA_ROOT=self.media_root)
        override.enable()
        self.addCleanup(override.disable)
        self.addCleanup(shutil.rmtree, self.media_root, ignore_errors=True)

        self.author = User.objects.create_user(
            email='author@example.com', nickname='author', username='홍길동', password=PASSWORD,
        )
        self.follower = User.objects.create_user(
            email='follower@example.com', nickname='follower', username='김철수', password=PASSWORD,
        )
        self.stranger = User.objects.create_user(
            email='stranger@example.com', nickname='stranger', username='박영희', password=PASSWORD,
        )
        Follow.objects.create(follower=self.follower, following=self.author)


class CreatePostTests(FeedTestCase):
    """기능적 설명: 게시글 작성 API의 검증.

    코드적 해석: 정상 작성, 입력 오류, 경계값, 로그인과 CSRF 권한을 확인한다.
    """

    def setUp(self):
        """기능적 설명: 작성자로 로그인한 상태 준비.

        코드적 해석: 준비 작업 뒤 작성자로 로그인한다.
        """
        super().setUp()
        self.client, self.token = login('author@example.com')

    def create(self, data=None, client=None, token=None):
        """기능적 설명: 화면과 같은 방식의 게시글 작성 요청.

        코드적 해석: CSRF 토큰과 프론트엔드 출처를 담아 multipart POST 요청.

        Args:
            data: 요청 본문으로 보낼 값.
            client: 사용할 클라이언트. 없으면 작성자.
            token: 사용할 CSRF 토큰. 없으면 작성자의 토큰.

        Returns:
            게시글 작성 API의 응답.
        """
        return (client or self.client).post(
            POSTS_URL, data or {}, format='multipart',
            HTTP_X_CSRFTOKEN=token or self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

    def test_create_text_only_post(self):
        """기능적 설명: 글만 있는 게시글 작성 확인.

        코드적 해석: 201 응답과 저장된 값, 사진 없음 확인.
        """
        response = self.create({'content': '  안녕하세요  ', 'visibility': 'public'})

        self.assertEqual(response.status_code, 201)
        post = Post.objects.get()
        self.assertEqual(post.content, '안녕하세요')
        self.assertEqual(post.author, self.author)
        self.assertEqual(response.data['post']['images'], [])

    def test_create_images_only_post(self):
        """기능적 설명: 사진만 있는 게시글 작성 확인.

        코드적 해석: 본문 없이 사진 두 장을 올리면 순서대로 WebP로 저장되는지 확인.
        """
        response = self.create({'images': [make_upload('a.jpg'), make_upload('b.png', image_format='PNG')]})

        self.assertEqual(response.status_code, 201)
        post = Post.objects.get()
        self.assertEqual(post.content, '')
        self.assertEqual(post.visibility, 'public')
        images = list(post.images.all())
        self.assertEqual([image.position for image in images], [0, 1])
        for image in images:
            self.assertTrue(image.image.name.endswith('.webp'))
            self.assertTrue(Path(self.media_root, image.image.name).exists())

    def test_create_text_and_images_post_with_followers_visibility(self):
        """기능적 설명: 글과 사진을 함께, 팔로워 공개로 작성하는 경우 확인.

        코드적 해석: 저장된 공개 범위와 사진 개수 확인.
        """
        response = self.create({'content': '글', 'visibility': 'followers', 'images': [make_upload()]})

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Post.objects.get().visibility, 'followers')
        self.assertEqual(PostImage.objects.count(), 1)

    def test_large_image_is_resized_keeping_ratio(self):
        """기능적 설명: 큰 사진이 비율을 유지한 채 줄어드는지 확인.

        코드적 해석: 3000x1500 사진이 긴 변 1440px(1440x720)로 저장되는지 확인.
        """
        self.create({'images': [make_upload(size=(3000, 1500))]})

        with Image.open(PostImage.objects.get().image.path) as saved:
            self.assertEqual(saved.size, (1440, 720))

    def test_empty_post_is_rejected(self):
        """기능적 설명: 글과 사진이 모두 없는 게시글 거부 확인.

        코드적 해석: 아무것도 없는 경우와 공백뿐인 글 모두 400인지 확인.
        """
        for data in ({}, {'content': '   '}):
            response = self.create(data)
            self.assertEqual(response.status_code, 400)
            self.assertEqual(response.data['code'], 'empty_post')
        self.assertEqual(Post.objects.count(), 0)

    def test_invalid_visibility_is_rejected(self):
        """기능적 설명: 허용되지 않은 공개 범위 거부 확인.

        코드적 해석: 정의되지 않은 값이면 400이고 저장되지 않는지 확인.
        """
        response = self.create({'content': '글', 'visibility': 'private'})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'invalid_visibility')
        self.assertEqual(Post.objects.count(), 0)

    def test_content_length_boundary(self):
        """기능적 설명: 본문 길이 경계 확인.

        코드적 해석: 상한 길이는 허용하고 1자 초과는 거부.
        """
        self.assertEqual(self.create({'content': 'a' * MAX_CONTENT_LENGTH}).status_code, 201)

        response = self.create({'content': 'a' * (MAX_CONTENT_LENGTH + 1)})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'content_too_long')

    def test_image_count_boundary(self):
        """기능적 설명: 사진 장수 경계 확인.

        코드적 해석: 상한 장수는 허용하고 1장 초과는 거부하며 거부 시 저장되지 않음을 확인.
        """
        ok = self.create({'images': [make_upload() for _ in range(MAX_IMAGE_COUNT)]})
        self.assertEqual(ok.status_code, 201)

        response = self.create({'images': [make_upload() for _ in range(MAX_IMAGE_COUNT + 1)]})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'too_many_images')
        self.assertEqual(Post.objects.count(), 1)

    def test_invalid_image_rejects_whole_post(self):
        """기능적 설명: 이미지가 아닌 파일이 섞이면 게시글 전체를 거부하는지 확인.

        코드적 해석: 확장자만 이미지인 텍스트 파일과 정상 사진을 함께 보내 400이고 아무것도 저장되지 않는지 확인.
        """
        fake = SimpleUploadedFile('fake.jpg', b'not an image')

        response = self.create({'content': '글', 'images': [make_upload(), fake]})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'invalid_image')
        self.assertEqual(Post.objects.count(), 0)
        self.assertEqual(list(Path(self.media_root).rglob('*.webp')), [])

    def test_unsupported_format_is_rejected(self):
        """기능적 설명: 허용되지 않은 이미지 형식 거부 확인.

        코드적 해석: GIF 파일이 invalid_image로 거부되는지 확인.
        """
        response = self.create({'images': [make_upload('a.gif', image_format='GIF')]})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'invalid_image')

    def test_too_large_file_is_rejected(self):
        """기능적 설명: 용량 초과 사진 거부 확인.

        코드적 해석: 허용 용량을 낮춰 정상 사진이 file_too_large로 거부되는지 확인.
        """
        with patch('apps.feed.posts.serializers.MAX_FILE_SIZE', 10):
            response = self.create({'images': [make_upload()]})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'file_too_large')

    def test_files_are_cleaned_up_when_saving_fails(self):
        """기능적 설명: 저장 도중 실패하면 이미 쓴 파일이 남지 않는지 확인.

        코드적 해석: 두 번째 사진 저장에서 오류를 일으켜 게시글이 롤백되고 첫 번째 파일이 삭제되는지 확인.
        """
        original_save = PostImage.save
        calls = []

        def failing_save(instance, *args, **kwargs):
            """기능적 설명: 두 번째 호출에서 실패하는 저장 대체 함수.

            코드적 해석: 호출 횟수를 세어 두 번째에 예외를 일으키고, 그 전에는 원래 저장을 실행.
            """
            calls.append(instance)
            if len(calls) == 2:
                raise RuntimeError('저장 실패')
            return original_save(instance, *args, **kwargs)

        self.client.raise_request_exception = False
        with patch.object(PostImage, 'save', failing_save):
            response = self.create({'images': [make_upload(), make_upload()]})

        self.assertEqual(response.status_code, 500)
        self.assertEqual(Post.objects.count(), 0)
        self.assertEqual(list(Path(self.media_root).rglob('*.webp')), [])

    def test_login_is_required(self):
        """기능적 설명: 비로그인 작성 차단 확인.

        코드적 해석: 로그인하지 않은 클라이언트의 요청이 401이고 저장되지 않는지 확인.
        """
        response = APIClient().post(POSTS_URL, {'content': '글'}, format='multipart')

        self.assertEqual(response.status_code, 401)
        self.assertEqual(Post.objects.count(), 0)

    def test_csrf_token_is_required(self):
        """기능적 설명: CSRF 토큰 없는 작성 차단 확인.

        코드적 해석: 토큰 없이 요청하면 403이고 저장되지 않는지 확인.
        """
        response = self.client.post(POSTS_URL, {'content': '글'}, format='multipart', HTTP_ORIGIN=FRONTEND_ORIGIN)

        self.assertEqual(response.status_code, 403)
        self.assertEqual(Post.objects.count(), 0)

    def test_author_cannot_be_chosen_by_request(self):
        """기능적 설명: 요청값으로 작성자를 바꿀 수 없는지 확인.

        코드적 해석: author 값을 보내도 로그인한 회원이 작성자로 저장되는지 확인.
        """
        self.create({'content': '글', 'author': self.stranger.pk, 'author_id': self.stranger.pk})

        self.assertEqual(Post.objects.get().author, self.author)

    def test_throttle(self):
        """기능적 설명: 작성 횟수 제한 확인.

        코드적 해석: 허용 횟수를 1로 낮추면 두 번째 요청이 429인지 확인.
        """
        with patch.object(PostCreateThrottle, 'THROTTLE_RATES', {'post_create': '1/hour'}):
            first = self.create({'content': '첫 글'})
            second = self.create({'content': '둘째 글'})

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 429)


class UserPostsTests(FeedTestCase):
    """기능적 설명: 회원별 게시글 목록 API의 검증.

    코드적 해석: 공개 범위에 따라 조회하는 사람별로 보이는 글이 달라지는지와 페이지 나누기를 확인한다.
    """

    def setUp(self):
        """기능적 설명: 공개 범위가 다른 게시글 두 개 준비.

        코드적 해석: 작성자의 전체 공개 글 하나와 팔로워 공개 글 하나를 만든다.
        """
        super().setUp()
        self.public_post = Post.objects.create(author=self.author, content='전체', visibility='public')
        self.followers_post = Post.objects.create(author=self.author, content='팔로워', visibility='followers')

    def contents(self, client):
        """기능적 설명: 작성자의 게시글 목록 조회 후 본문만 추출.

        코드적 해석: 목록 API를 호출해 200을 확인하고 본문 목록을 반환.

        Args:
            client: 조회에 사용할 클라이언트.

        Returns:
            조회된 게시글의 본문 목록(최신순).
        """
        response = client.get(user_posts_url(self.author.user_code))
        self.assertEqual(response.status_code, 200)
        return [post['content'] for post in response.data['posts']]

    def test_anonymous_sees_only_public(self):
        """기능적 설명: 비로그인 조회자는 전체 공개 글만 보는지 확인.

        코드적 해석: 로그인 없이 조회해 전체 공개 글만 나오는지 확인.
        """
        self.assertEqual(self.contents(APIClient()), ['전체'])

    def test_non_follower_sees_only_public(self):
        """기능적 설명: 팔로우하지 않은 회원은 전체 공개 글만 보는지 확인.

        코드적 해석: 낯선 회원으로 로그인해 조회.
        """
        client, _ = login('stranger@example.com')

        self.assertEqual(self.contents(client), ['전체'])

    def test_follower_sees_followers_posts(self):
        """기능적 설명: 팔로워는 팔로워 공개 글도 보는지 확인.

        코드적 해석: 팔로워로 로그인해 최신순으로 두 글이 모두 나오는지 확인.
        """
        client, _ = login('follower@example.com')

        self.assertEqual(self.contents(client), ['팔로워', '전체'])

    def test_author_sees_own_posts(self):
        """기능적 설명: 작성자 본인은 자신의 모든 글을 보는지 확인.

        코드적 해석: 작성자로 로그인해 두 글이 모두 나오는지 확인.
        """
        client, _ = login('author@example.com')

        self.assertEqual(self.contents(client), ['팔로워', '전체'])

    def test_unfollow_hides_followers_posts_again(self):
        """기능적 설명: 팔로우를 끊으면 팔로워 공개 글이 다시 가려지는지 확인.

        코드적 해석: 관계를 삭제한 뒤 같은 회원의 조회 결과 확인.
        """
        client, _ = login('follower@example.com')
        Follow.objects.all().delete()

        self.assertEqual(self.contents(client), ['전체'])

    def test_followed_by_author_does_not_grant_access(self):
        """기능적 설명: 작성자가 상대를 팔로우하는 것만으로는 볼 수 없는지 확인.

        코드적 해석: 방향이 반대인 관계(작성자가 낯선 회원을 팔로우)에서 낯선 회원의 조회 결과 확인.
        """
        Follow.objects.create(follower=self.author, following=self.stranger)
        client, _ = login('stranger@example.com')

        self.assertEqual(self.contents(client), ['전체'])

    def test_other_authors_posts_are_not_included(self):
        """기능적 설명: 다른 회원의 글이 섞이지 않는지 확인.

        코드적 해석: 낯선 회원이 쓴 글이 작성자의 목록에 없는지 확인.
        """
        Post.objects.create(author=self.stranger, content='남의 글', visibility='public')

        self.assertNotIn('남의 글', self.contents(APIClient()))

    def test_response_has_no_private_user_data(self):
        """기능적 설명: 작성자 정보에 이메일이 노출되지 않는지 확인.

        코드적 해석: 응답의 작성자 항목이 id, user_code, nickname, profile_image_url뿐인지 확인.
        """
        response = APIClient().get(user_posts_url(self.author.user_code))

        self.assertEqual(
            set(response.data['posts'][0]['author']), {'id', 'user_code', 'nickname', 'profile_image_url'},
        )

    def test_pagination(self):
        """기능적 설명: 페이지 나누기 경계 확인.

        코드적 해석: 전체 공개 글 13개가 12개씩 나뉘고 마지막 페이지에서 has_next가 False인지, 잘못된 page 값은 첫 페이지인지 확인.
        """
        Post.objects.bulk_create([
            Post(author=self.author, content=f'글{index}', visibility='public') for index in range(12)
        ])
        client = APIClient()

        first = client.get(user_posts_url(self.author.user_code))
        second = client.get(user_posts_url(self.author.user_code), {'page': 2})
        invalid = client.get(user_posts_url(self.author.user_code), {'page': 'abc'})

        self.assertEqual(len(first.data['posts']), 12)
        self.assertTrue(first.data['has_next'])
        self.assertEqual(len(second.data['posts']), 1)
        self.assertFalse(second.data['has_next'])
        self.assertEqual(len(invalid.data['posts']), 12)

    def test_unknown_user_returns_404(self):
        """기능적 설명: 없는 회원의 목록 조회는 404인지 확인.

        코드적 해석: 존재하지 않는 번호로 조회.
        """
        self.assertEqual(APIClient().get(user_posts_url('ZZZZZZZZZZ')).status_code, 404)

    def test_member_number_and_malformed_codes_return_404(self):
        """기능적 설명: 회원 번호나 형식이 틀린 코드로는 조회되지 않는지 확인.

        코드적 해석: 실제 회원 번호, 짧은 문자열, 소문자 변형이 아닌 임의 문자열로 조회해 모두 404인지 확인.
        """
        for value in (str(self.author.pk), 'abc', self.author.user_code[:-1]):
            with self.subTest(value=value):
                self.assertEqual(APIClient().get(user_posts_url(value)).status_code, 404)


class FeedTests(FeedTestCase):
    """기능적 설명: 게시판 목록 API의 검증.

    코드적 해석: 여러 회원의 글이 공개 규칙에 따라 조회자별로 올바르게 모이는지, 정렬과 페이지 경계, 로그인 권한을 확인한다.
    """

    def setUp(self):
        """기능적 설명: 회원별, 공개 범위별 게시글 준비.

        코드적 해석: 작성자(팔로워가 팔로우 중)의 전체 공개와 팔로워 공개 글, 낯선 회원의 전체 공개와 팔로워 공개 글,
        팔로워 본인의 글을 시간순으로 만든다.
        """
        super().setUp()
        Post.objects.create(author=self.author, content='작성자 전체', visibility='public')
        Post.objects.create(author=self.author, content='작성자 팔로워', visibility='followers')
        Post.objects.create(author=self.stranger, content='낯선이 전체', visibility='public')
        Post.objects.create(author=self.stranger, content='낯선이 팔로워', visibility='followers')
        Post.objects.create(author=self.follower, content='팔로워 본인', visibility='followers')

    def contents(self, email):
        """기능적 설명: 지정한 회원으로 게시판을 조회해 본문만 추출.

        코드적 해석: 로그인한 뒤 게시판 API를 호출해 200을 확인하고 본문 목록을 반환.

        Args:
            email: 로그인할 회원의 이메일.

        Returns:
            조회된 게시글의 본문 목록(최신순).
        """
        client, _ = login(email)
        response = client.get(FEED_URL)
        self.assertEqual(response.status_code, 200)
        return [post['content'] for post in response.data['posts']]

    def test_follower_sees_public_followed_and_own_posts(self):
        """기능적 설명: 팔로워의 게시판 구성 확인.

        코드적 해석: 모든 전체 공개 글, 팔로우한 작성자의 팔로워 공개 글, 본인 글이 최신순으로 나오고
        팔로우하지 않은 회원의 팔로워 공개 글은 빠지는지 확인.
        """
        self.assertEqual(
            self.contents('follower@example.com'),
            ['팔로워 본인', '낯선이 전체', '작성자 팔로워', '작성자 전체'],
        )

    def test_non_follower_does_not_see_followers_posts(self):
        """기능적 설명: 아무도 팔로우하지 않은 회원의 게시판 구성 확인.

        코드적 해석: 모든 전체 공개 글과 본인 글만 보이고 팔로워 공개 글은 보이지 않는지 확인.
        """
        Post.objects.create(author=self.stranger, content='낯선이 본인', visibility='followers')

        self.assertEqual(
            self.contents('stranger@example.com'),
            ['낯선이 본인', '낯선이 팔로워', '낯선이 전체', '작성자 전체'],
        )

    def test_unfollow_removes_followers_posts(self):
        """기능적 설명: 팔로우를 끊으면 그 회원의 팔로워 공개 글이 사라지는지 확인.

        코드적 해석: 관계를 삭제한 뒤 같은 회원의 게시판 확인.
        """
        Follow.objects.all().delete()

        self.assertNotIn('작성자 팔로워', self.contents('follower@example.com'))

    def test_following_direction_matters(self):
        """기능적 설명: 상대가 나를 팔로우하는 것만으로는 그 글이 보이지 않는지 확인.

        코드적 해석: 작성자는 팔로워를 팔로우하지 않으므로 작성자 게시판에 팔로워의 팔로워 공개 글이 없는지 확인.
        """
        self.assertNotIn('팔로워 본인', self.contents('author@example.com'))

    def test_login_is_required(self):
        """기능적 설명: 비로그인 조회 차단 확인.

        코드적 해석: 로그인하지 않은 요청이 401인지 확인.
        """
        self.assertEqual(APIClient().get(FEED_URL).status_code, 401)

    def test_guest_sees_only_public_posts(self):
        """기능적 설명: 게스트의 게시판 구성 확인.

        코드적 해석: 게스트로 조회하면 전체 공개 글만 나오는지 확인.
        """
        client = APIClient()
        client.post('/api/test/guest_login/', {}, format='json')

        response = client.get(FEED_URL)

        self.assertEqual(response.status_code, 200)
        self.assertEqual([post['content'] for post in response.data['posts']], ['낯선이 전체', '작성자 전체'])

    def test_pagination_boundary(self):
        """기능적 설명: 페이지 경계 확인.

        코드적 해석: 정확히 12개일 때는 다음 페이지가 없고, 13개가 되면 다음 페이지가 있으며 둘째 페이지에 1개가 남는지 확인.
        잘못된 page 값은 첫 페이지로 처리되는지도 확인.
        """
        Post.objects.all().delete()
        Post.objects.bulk_create([Post(author=self.author, content=f'글{n}', visibility='public') for n in range(12)])
        client, _ = login('stranger@example.com')

        exact = client.get(FEED_URL)
        self.assertEqual(len(exact.data['posts']), 12)
        self.assertFalse(exact.data['has_next'])

        Post.objects.create(author=self.author, content='글12', visibility='public')
        first = client.get(FEED_URL)
        second = client.get(FEED_URL, {'page': 2})
        invalid = client.get(FEED_URL, {'page': 'abc'})

        self.assertTrue(first.data['has_next'])
        self.assertEqual(len(second.data['posts']), 1)
        self.assertFalse(second.data['has_next'])
        self.assertEqual(len(invalid.data['posts']), 12)

    def test_response_has_no_private_user_data(self):
        """기능적 설명: 작성자 정보에 이메일이 노출되지 않는지 확인.

        코드적 해석: 응답의 작성자 항목이 id, user_code, nickname, profile_image_url뿐인지 확인.
        """
        client, _ = login('follower@example.com')
        author = client.get(FEED_URL).data['posts'][0]['author']

        self.assertEqual(set(author), {'id', 'user_code', 'nickname', 'profile_image_url'})


def post_url(post_id):
    """기능적 설명: 게시글 수정, 삭제 API 주소 생성.

    코드적 해석: 게시글 번호를 경로에 넣어 반환.

    Args:
        post_id: 게시글 번호.

    Returns:
        수정, 삭제 API 주소.
    """
    return f'/api/test/posts/{post_id}/'


class ModifyPostTests(FeedTestCase):
    """기능적 설명: 게시글 수정과 삭제 API의 검증.

    코드적 해석: 글, 공개 범위, 사진 추가와 삭제의 정상 동작, 입력 경계, 파일 정리, 본인만 가능한 권한을 확인한다.
    """

    def setUp(self):
        """기능적 설명: 작성자로 로그인하고 사진 두 장짜리 게시글 준비.

        코드적 해석: 준비 작업 뒤 작성자로 로그인해 글과 사진 두 장이 있는 전체 공개 게시글을 만든다.
        """
        super().setUp()
        self.client, self.token = login('author@example.com')
        response = self.client.post(
            POSTS_URL, {'content': '원본', 'visibility': 'public', 'images': [make_upload(), make_upload()]},
            format='multipart', HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )
        self.post = Post.objects.get(pk=response.data['post']['id'])
        self.image_ids = [image['id'] for image in response.data['post']['images']]

    def send(self, method, data=None, client=None, token=None, post_id=None):
        """기능적 설명: 화면과 같은 방식의 수정, 삭제 요청.

        코드적 해석: CSRF 토큰과 프론트엔드 출처를 담아 multipart로 요청.

        Args:
            method: 'patch' 또는 'delete'.
            data: 요청 본문으로 보낼 값.
            client: 사용할 클라이언트. 없으면 작성자.
            token: 사용할 CSRF 토큰. 없으면 작성자의 토큰.
            post_id: 대상 게시글 번호. 없으면 준비한 게시글.

        Returns:
            수정, 삭제 API의 응답.
        """
        kwargs = {'HTTP_X_CSRFTOKEN': token or self.token, 'HTTP_ORIGIN': FRONTEND_ORIGIN}
        url = post_url(post_id or self.post.pk)
        if method == 'delete':
            return (client or self.client).delete(url, **kwargs)
        return (client or self.client).patch(url, data or {}, format='multipart', **kwargs)

    def stored_files(self):
        """기능적 설명: 저장소에 남은 사진 파일 수집.

        코드적 해석: 임시 저장소의 WebP 파일 경로 목록을 반환.

        Returns:
            파일 경로 목록.
        """
        return list(Path(self.media_root).rglob('*.webp'))

    def test_edit_content_and_visibility_keeps_images(self):
        """기능적 설명: 글과 공개 범위만 수정하는 경우 확인.

        코드적 해석: 값이 바뀌고 사진은 그대로인지 확인.
        """
        response = self.send('patch', {'content': '  수정됨  ', 'visibility': 'followers'})

        self.assertEqual(response.status_code, 200)
        self.post.refresh_from_db()
        self.assertEqual((self.post.content, self.post.visibility), ('수정됨', 'followers'))
        self.assertEqual([image['id'] for image in response.data['post']['images']], self.image_ids)

    def test_new_post_has_no_edited_time_and_edit_records_it(self):
        """기능적 설명: 수정 시각 기록 확인.

        코드적 해석: 새 글은 수정 시각이 없고(응답은 None), 수정에 성공하면 현재 시각이 기록되어 응답에도 담기는지 확인.
        """
        self.assertIsNone(self.post.edited_at)

        response = self.send('patch', {'content': '수정됨'})

        self.assertEqual(response.status_code, 200)
        self.post.refresh_from_db()
        self.assertIsNotNone(self.post.edited_at)
        self.assertEqual(response.data['post']['edited_at'], self.post.edited_at.isoformat())

    def test_failed_edit_does_not_record_edited_time(self):
        """기능적 설명: 실패한 수정은 수정 시각을 남기지 않는지 확인.

        코드적 해석: 검사에서 거부되는 수정(공개 범위 오류)과 저장 도중 실패한 수정 뒤에도 수정 시각이 비어 있는지 확인.
        """
        self.send('patch', {'visibility': 'private'})
        self.assertIsNone(Post.objects.get(pk=self.post.pk).edited_at)

        self.client.raise_request_exception = False
        with patch.object(PostImage, 'save', side_effect=RuntimeError('저장 실패')):
            response = self.send('patch', {'content': '바뀌면 안 됨', 'images': [make_upload()]})

        self.assertEqual(response.status_code, 500)
        self.assertIsNone(Post.objects.get(pk=self.post.pk).edited_at)

    def test_edited_time_is_included_in_lists(self):
        """기능적 설명: 목록 응답에 수정 시각이 포함되는지 확인.

        코드적 해석: 수정한 글은 회원별 목록과 게시판에서 시각이 있고, 수정하지 않은 글은 None인지 확인.
        """
        untouched = Post.objects.create(author=self.author, content='그대로', visibility='public')
        self.send('patch', {'content': '고침'})

        by_id = {
            post['id']: post['edited_at']
            for post in self.client.get(user_posts_url(self.author.user_code)).data['posts']
        }
        feed_by_id = {post['id']: post['edited_at'] for post in self.client.get(FEED_URL).data['posts']}

        for posts in (by_id, feed_by_id):
            self.assertIsNotNone(posts[self.post.pk])
            self.assertIsNone(posts[untouched.pk])

    def test_omitted_fields_are_unchanged(self):
        """기능적 설명: 요청에 없는 값은 바뀌지 않는지 확인.

        코드적 해석: 공개 범위만 보내도 본문과 사진이 유지되는지 확인.
        """
        self.send('patch', {'visibility': 'followers'})

        self.post.refresh_from_db()
        self.assertEqual(self.post.content, '원본')
        self.assertEqual(self.post.images.count(), 2)

    def test_remove_one_image_deletes_file_and_renumbers(self):
        """기능적 설명: 사진 한 장 삭제 확인.

        코드적 해석: 첫 번째 사진을 지우면 행과 파일이 사라지고 남은 사진의 순서가 0이 되는지 확인.
        """
        first = PostImage.objects.get(pk=self.image_ids[0])
        first_path = Path(first.image.path)

        response = self.send('patch', {'remove_image_ids': [self.image_ids[0]]})

        self.assertEqual(response.status_code, 200)
        self.assertFalse(first_path.exists())
        remaining = PostImage.objects.get(post=self.post)
        self.assertEqual((remaining.pk, remaining.position), (self.image_ids[1], 0))
        self.assertEqual(len(self.stored_files()), 1)

    def test_add_images_appends_after_existing(self):
        """기능적 설명: 사진 추가 확인.

        코드적 해석: 새 사진 한 장이 기존 사진 뒤에 붙고 순서가 0, 1, 2인지 확인.
        """
        response = self.send('patch', {'images': [make_upload()]})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([image.position for image in self.post.images.all()], [0, 1, 2])
        self.assertEqual(len(response.data['post']['images']), 3)
        self.assertEqual(len(self.stored_files()), 3)

    def test_remove_and_add_together(self):
        """기능적 설명: 삭제와 추가를 한 번에 하는 경우 확인.

        코드적 해석: 둘 다 지우고 한 장을 추가해도 한 장이 순서 0으로 남는지 확인.
        """
        response = self.send('patch', {'remove_image_ids': self.image_ids, 'images': [make_upload()]})

        self.assertEqual(response.status_code, 200)
        images = list(self.post.images.all())
        self.assertEqual(len(images), 1)
        self.assertNotIn(images[0].pk, self.image_ids)
        self.assertEqual(images[0].position, 0)

    def test_image_count_boundary_uses_final_count(self):
        """기능적 설명: 사진 개수 상한이 최종 개수로 검사되는지 확인.

        코드적 해석: 기존 2장에 8장을 추가하면 10장이라 허용되고, 1장 더 추가하면 거부되며,
        기존 사진을 지우면서 추가하면 최종 10장이라 허용되는지 확인.
        """
        ok = self.send('patch', {'images': [make_upload() for _ in range(MAX_IMAGE_COUNT - 2)]})
        self.assertEqual(ok.status_code, 200)

        over = self.send('patch', {'images': [make_upload()]})
        self.assertEqual(over.status_code, 400)
        self.assertEqual(over.data['code'], 'too_many_images')

        swapped = self.send('patch', {'remove_image_ids': self.image_ids[:1], 'images': [make_upload()]})
        self.assertEqual(swapped.status_code, 200)
        self.assertEqual(self.post.images.count(), MAX_IMAGE_COUNT)

    def test_clearing_content_is_allowed_only_with_images(self):
        """기능적 설명: 본문 비우기 규칙 확인.

        코드적 해석: 사진이 남으면 본문을 비울 수 있고, 사진을 모두 지우면서 본문도 비우면 거부되며 아무것도 바뀌지 않는지 확인.
        """
        self.assertEqual(self.send('patch', {'content': ''}).status_code, 200)

        response = self.send('patch', {'content': '', 'remove_image_ids': self.image_ids})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'empty_post')
        self.assertEqual(self.post.images.count(), 2)
        self.assertEqual(len(self.stored_files()), 2)

    def test_removing_all_images_is_allowed_when_content_exists(self):
        """기능적 설명: 글이 있으면 사진을 모두 지울 수 있는지 확인.

        코드적 해석: 모든 사진을 지우면 행과 파일이 모두 사라지는지 확인.
        """
        response = self.send('patch', {'remove_image_ids': self.image_ids})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.post.images.count(), 0)
        self.assertEqual(self.stored_files(), [])

    def test_content_length_and_visibility_validation(self):
        """기능적 설명: 본문 길이와 공개 범위 검사 확인.

        코드적 해석: 상한은 허용하고 초과와 잘못된 공개 범위는 거부.
        """
        self.assertEqual(self.send('patch', {'content': 'a' * MAX_CONTENT_LENGTH}).status_code, 200)
        self.assertEqual(self.send('patch', {'content': 'a' * (MAX_CONTENT_LENGTH + 1)}).data['code'], 'content_too_long')
        self.assertEqual(self.send('patch', {'visibility': 'private'}).data['code'], 'invalid_visibility')

    def test_invalid_remove_ids_are_rejected(self):
        """기능적 설명: 잘못된 삭제 사진 번호 거부 확인.

        코드적 해석: 숫자가 아닌 값, 없는 번호, 다른 게시글의 사진 번호가 모두 400이고 아무것도 지워지지 않는지 확인.
        """
        other_post = Post.objects.create(author=self.author, content='다른 글')
        other_image = PostImage.objects.create(post=other_post, image='posts/other.webp', position=0)

        for value in ('abc', 999999, other_image.pk):
            with self.subTest(value=value):
                response = self.send('patch', {'remove_image_ids': [value]})
                self.assertEqual(response.status_code, 400)
                self.assertEqual(response.data['code'], 'invalid_image_id')
        self.assertEqual(self.post.images.count(), 2)

    def test_invalid_new_image_changes_nothing(self):
        """기능적 설명: 새 사진이 잘못되면 어떤 변경도 일어나지 않는지 확인.

        코드적 해석: 정상 삭제 요청에 가짜 이미지를 함께 보내 400이고 기존 사진과 본문이 그대로인지 확인.
        """
        fake = SimpleUploadedFile('fake.jpg', b'not an image')

        response = self.send('patch', {'content': '바뀌면 안 됨', 'remove_image_ids': self.image_ids[:1], 'images': [fake]})

        self.assertEqual(response.status_code, 400)
        self.post.refresh_from_db()
        self.assertEqual(self.post.content, '원본')
        self.assertEqual(self.post.images.count(), 2)
        self.assertEqual(len(self.stored_files()), 2)

    def test_failure_while_saving_keeps_old_state_and_cleans_new_files(self):
        """기능적 설명: 저장 도중 실패하면 기존 상태가 유지되고 새 파일이 남지 않는지 확인.

        코드적 해석: 사진 한 장 삭제와 두 장 추가 중 두 번째 새 사진 저장에서 오류를 일으켜, 롤백으로 삭제 대상 사진이 남고
        새로 쓴 파일은 정리되며 기존 파일도 그대로인지 확인.
        """
        original_save = PostImage.save
        calls = []

        def failing_save(instance, *args, **kwargs):
            """기능적 설명: 새 사진의 두 번째 저장에서 실패하는 저장 대체 함수.

            코드적 해석: update_fields 없는 저장(새 사진 저장)의 횟수를 세어 두 번째에 예외를 일으킴.
            """
            if 'update_fields' not in kwargs:
                calls.append(instance)
                if len(calls) == 2:
                    raise RuntimeError('저장 실패')
            return original_save(instance, *args, **kwargs)

        self.client.raise_request_exception = False
        with patch.object(PostImage, 'save', failing_save):
            response = self.send('patch', {
                'content': '바뀌면 안 됨', 'remove_image_ids': self.image_ids[:1],
                'images': [make_upload(), make_upload()],
            })

        self.assertEqual(response.status_code, 500)
        self.post.refresh_from_db()
        self.assertEqual(self.post.content, '원본')
        self.assertEqual(self.post.images.count(), 2)
        self.assertEqual(len(self.stored_files()), 2)

    def test_delete_removes_post_rows_and_files(self):
        """기능적 설명: 게시글 삭제 확인.

        코드적 해석: 게시글, 사진 행, 사진 파일이 모두 사라지는지 확인.
        """
        response = self.send('delete')

        self.assertEqual(response.status_code, 200)
        self.assertFalse(Post.objects.filter(pk=self.post.pk).exists())
        self.assertEqual(PostImage.objects.count(), 0)
        self.assertEqual(self.stored_files(), [])

    def test_deleted_post_disappears_from_lists(self):
        """기능적 설명: 삭제한 글이 목록에서 사라지는지 확인.

        코드적 해석: 삭제 뒤 회원별 목록과 게시판에 나타나지 않고, 같은 글을 다시 삭제하면 404인지 확인.
        """
        self.send('delete')

        self.assertEqual(APIClient().get(user_posts_url(self.author.user_code)).data['posts'], [])
        self.assertEqual(self.send('delete').status_code, 404)

    def test_other_members_cannot_modify_or_delete(self):
        """기능적 설명: 다른 회원의 글은 수정, 삭제할 수 없는지 확인.

        코드적 해석: 팔로워로 로그인해 수정과 삭제를 시도하면 404이고 아무것도 바뀌지 않는지 확인.
        """
        client, token = login('follower@example.com')

        patch_response = self.send('patch', {'content': '탈취'}, client=client, token=token)
        delete_response = self.send('delete', client=client, token=token)

        self.assertEqual(patch_response.status_code, 404)
        self.assertEqual(delete_response.status_code, 404)
        self.post.refresh_from_db()
        self.assertEqual(self.post.content, '원본')
        self.assertEqual(self.post.images.count(), 2)

    def test_unknown_post_returns_404(self):
        """기능적 설명: 없는 게시글은 404인지 확인.

        코드적 해석: 존재하지 않는 번호로 수정과 삭제.
        """
        self.assertEqual(self.send('patch', {'content': 'x'}, post_id=999999).status_code, 404)
        self.assertEqual(self.send('delete', post_id=999999).status_code, 404)

    def test_login_is_required(self):
        """기능적 설명: 비로그인 수정, 삭제 차단 확인.

        코드적 해석: 로그인하지 않은 요청이 401이고 글이 그대로인지 확인.
        """
        anonymous = APIClient()

        self.assertEqual(anonymous.patch(post_url(self.post.pk), {'content': 'x'}, format='multipart').status_code, 401)
        self.assertEqual(anonymous.delete(post_url(self.post.pk)).status_code, 401)
        self.assertTrue(Post.objects.filter(pk=self.post.pk).exists())

    def test_csrf_token_is_required(self):
        """기능적 설명: CSRF 토큰 없는 수정, 삭제 차단 확인.

        코드적 해석: 토큰 없이 요청하면 403이고 글이 그대로인지 확인.
        """
        patch_response = self.client.patch(
            post_url(self.post.pk), {'content': 'x'}, format='multipart', HTTP_ORIGIN=FRONTEND_ORIGIN,
        )
        delete_response = self.client.delete(post_url(self.post.pk), HTTP_ORIGIN=FRONTEND_ORIGIN)

        self.assertEqual(patch_response.status_code, 403)
        self.assertEqual(delete_response.status_code, 403)
        self.assertTrue(Post.objects.filter(pk=self.post.pk, content='원본').exists())

    def test_throttle_is_shared_by_patch_and_delete(self):
        """기능적 설명: 수정과 삭제가 같은 횟수 제한을 쓰는지 확인.

        코드적 해석: 허용 횟수를 1로 낮추면 수정 뒤의 삭제가 429인지 확인.
        """
        with patch.object(PostModifyThrottle, 'THROTTLE_RATES', {'post_modify': '1/hour'}):
            first = self.send('patch', {'content': '첫 수정'})
            second = self.send('delete')

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 429)


class PostTotalSizeTests(FeedTestCase):
    """기능적 설명: 한 번에 올리는 사진 합계 크기 제한의 검증.

    코드적 해석: 상한과 같으면 성공, 1바이트 넘으면 실패하는지를 작성과 수정에서 확인한다.
    큰 파일을 만들지 않도록 상한 값을 테스트 사진 크기에 맞춰 바꾼다.
    """

    def setUp(self):
        """기능적 설명: 작성자로 로그인한 상태 준비.

        코드적 해석: 준비 작업 뒤 작성자로 로그인한다.
        """
        super().setUp()
        self.client, self.token = login('author@example.com')
        self.photo_size = make_upload().size

    def send(self, method, url):
        """기능적 설명: 사진 두 장을 담은 요청을 보낸다.

        코드적 해석: CSRF 토큰과 출처를 담아 multipart 요청을 보낸다.

        Args:
            method: 'post' 또는 'patch'.
            url: 요청 주소.

        Returns:
            API 응답.
        """
        return getattr(self.client, method)(
            url, {'images': [make_upload(), make_upload()]}, format='multipart',
            HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

    def patch_limit(self, limit):
        """기능적 설명: 합계 상한을 바꾼다.

        코드적 해석: 검사 모듈의 MAX_TOTAL_SIZE를 주어진 값으로 대체한다.

        Args:
            limit: 적용할 상한(바이트).

        Returns:
            with 문에서 쓰는 patch 객체.
        """
        return patch('apps.feed.posts.serializers.MAX_TOTAL_SIZE', limit)

    def test_create_at_limit_succeeds(self):
        """기능적 설명: 합계가 상한과 같으면 작성 성공.

        코드적 해석: 201 응답 확인.
        """
        with self.patch_limit(self.photo_size * 2):
            self.assertEqual(self.send('post', POSTS_URL).status_code, 201)

    def test_create_over_limit_fails(self):
        """기능적 설명: 합계가 상한을 1바이트 넘으면 작성 실패.

        코드적 해석: 400과 오류 코드, 저장된 게시글이 없음을 확인.
        """
        with self.patch_limit(self.photo_size * 2 - 1):
            response = self.send('post', POSTS_URL)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'total_too_large')
        self.assertFalse(Post.objects.exists())

    def test_update_over_limit_fails(self):
        """기능적 설명: 수정에서도 새 사진 합계가 상한을 넘으면 실패.

        코드적 해석: 400과 오류 코드, 사진이 추가되지 않음을 확인.
        """
        post = Post.objects.create(author=self.author, content='글')

        with self.patch_limit(self.photo_size * 2 - 1):
            response = self.send('patch', f'{POSTS_URL}{post.pk}/')

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'total_too_large')
        self.assertFalse(PostImage.objects.exists())
