# 게시글 입력의 검사와 사진 변환
from io import BytesIO

from PIL import Image, ImageOps

from ..models import Post

MAX_CONTENT_LENGTH = 2000
MAX_IMAGE_COUNT = 10
MAX_FILE_SIZE = 15 * 1024 * 1024
# 한 번에 올리는 새 사진의 합계 상한 (Cloud Run의 요청 크기 제한 32MB보다 작게 둠)
MAX_TOTAL_SIZE = 30 * 1024 * 1024
# 파일은 작아도 펼치면 메모리를 크게 쓰는 이미지를 막기 위한 가로x세로 상한
MAX_PIXELS = 50_000_000
ALLOWED_FORMATS = ('JPEG', 'PNG', 'WEBP')
# 긴 변의 최대 길이 (원본 비율은 유지)
OUTPUT_MAX_SIDE = 1440


def convert_post_image(upload):
    """기능적 설명: 업로드된 파일을 저장해도 안전한 게시글 사진으로 변환한다.

    코드적 해석: 용량이 크면 오류 코드를 반환한다. 파일 이름이 아닌 내용으로 형식(JPEG, PNG, WebP)을 판별하고,
    픽셀 수가 상한을 넘으면 거부한다. 촬영 방향을 반영한 뒤 긴 변이 최대 1440px이 되도록 비율을 유지한 채 줄이고
    WebP로 다시 인코딩한다. 원본의 EXIF 등 부가 정보는 옮기지 않는다.

    Args:
        upload: 업로드된 파일.

    Returns:
        (WebP 바이트, 오류 코드) 튜플. 성공이면 오류 코드는 None이고, 실패이면 바이트가 None이다.
        오류 코드는 file_too_large, invalid_image 중 하나이다.
    """
    if upload.size > MAX_FILE_SIZE:
        return None, 'file_too_large'

    try:
        with Image.open(upload, formats=ALLOWED_FORMATS) as source:
            if source.width * source.height > MAX_PIXELS:
                return None, 'invalid_image'

            image = ImageOps.exif_transpose(source)
            mode = 'RGBA' if image.has_transparency_data else 'RGB'
            image = image.convert(mode)
            image.thumbnail((OUTPUT_MAX_SIDE, OUTPUT_MAX_SIDE), Image.Resampling.LANCZOS)

            output = BytesIO()
            image.save(output, format='WEBP', quality=85)
    # 이미지가 아니거나 손상된 파일에서 Pillow가 내는 예외들
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError):
        return None, 'invalid_image'

    return output.getvalue(), None


def _check_post_values(content, visibility, image_count):
    """기능적 설명: 게시글 작성과 수정이 함께 쓰는 값 검사.

    코드적 해석: 공개 범위가 허용된 값인지, 본문 길이와 최종 사진 개수가 상한 이내인지,
    본문과 사진이 모두 비어 있지는 않은지 차례로 확인해 첫 번째 오류 코드를 반환한다.

    Args:
        content: 앞뒤 공백을 제거한 본문.
        visibility: 공개 범위 값.
        image_count: 저장이 끝났을 때 게시글에 남을 사진 개수.

    Returns:
        오류 코드(invalid_visibility, content_too_long, too_many_images, empty_post 중 하나). 문제가 없으면 None.
    """
    if visibility not in Post.Visibility.values:
        return 'invalid_visibility'
    if len(content) > MAX_CONTENT_LENGTH:
        return 'content_too_long'
    if image_count > MAX_IMAGE_COUNT:
        return 'too_many_images'
    if not content and image_count == 0:
        return 'empty_post'
    return None


def _clean_content(value):
    """기능적 설명: 입력된 본문의 앞뒤 공백을 제거한다.

    코드적 해석: 문자열이면 앞뒤 공백을 제거하고, 문자열이 아니면 빈 문자열로 처리한다.

    Args:
        value: 요청에서 읽은 본문 값.

    Returns:
        정리된 본문.
    """
    return value.strip() if isinstance(value, str) else ''


def _is_total_too_large(uploads):
    """기능적 설명: 새로 올리는 사진의 합계 크기가 상한을 넘는지 확인한다.

    코드적 해석: 업로드 파일 크기를 모두 더해 MAX_TOTAL_SIZE보다 큰지 비교한다.

    Args:
        uploads: 업로드 파일 목록.

    Returns:
        상한을 넘으면 True.
    """
    return sum(upload.size for upload in uploads) > MAX_TOTAL_SIZE


def validate_post_input(data, files):
    """기능적 설명: 게시글 작성 요청의 본문, 공개 범위, 사진 개수를 검사한다.

    코드적 해석: 본문 앞뒤 공백을 제거하고 공통 검사 규칙을 적용한다. 사진 파일 내용의 검사는 변환 단계에서 한다.

    Args:
        data: 요청의 폼 값(content, visibility).
        files: 요청의 업로드 파일 묶음(images).

    Returns:
        (검사된 값 dict, 오류 코드) 튜플. 성공이면 오류 코드는 None이고 dict에 content, visibility, uploads가 담긴다.
        실패이면 dict가 None이고 오류 코드는 invalid_visibility, content_too_long, too_many_images, empty_post, total_too_large 중 하나이다.
    """
    content = _clean_content(data.get('content', ''))
    visibility = data.get('visibility', Post.Visibility.PUBLIC)
    uploads = files.getlist('images')

    error_code = _check_post_values(content, visibility, len(uploads))
    if error_code:
        return None, error_code
    if _is_total_too_large(uploads):
        return None, 'total_too_large'

    return {'content': content, 'visibility': visibility, 'uploads': uploads}, None


def validate_post_update(data, files, post):
    """기능적 설명: 게시글 수정 요청의 본문, 공개 범위, 사진 추가와 삭제를 검사한다.

    코드적 해석: 요청에 없는 값(content, visibility)은 현재 값을 그대로 쓴다. 삭제할 사진 번호(remove_image_ids)가
    숫자이고 이 게시글의 사진인지 확인한 뒤, 기존 사진에서 삭제분을 빼고 새 사진을 더한 최종 개수로 공통 검사 규칙을 적용한다.
    그래서 사진이 있는 글은 본문을 비울 수 있고, 사진을 모두 지우면 본문이 있어야 한다.

    Args:
        data: 요청의 폼 값(content, visibility, remove_image_ids).
        files: 요청의 업로드 파일 묶음(images).
        post: 수정할 게시글. 사진을 미리 불러 둔 상태이면 추가 조회가 없다.

    Returns:
        (검사된 값 dict, 오류 코드) 튜플. 성공이면 오류 코드는 None이고 dict에 content, visibility, uploads, remove_ids가 담긴다.
        실패이면 dict가 None이고 오류 코드는 invalid_image_id와 작성 때의 오류 코드 중 하나이다.
    """
    content = _clean_content(data.get('content', post.content))
    visibility = data.get('visibility', post.visibility)
    uploads = files.getlist('images')

    try:
        remove_ids = {int(value) for value in data.getlist('remove_image_ids')}
    except ValueError:
        return None, 'invalid_image_id'

    existing_ids = {image.id for image in post.images.all()}
    if not remove_ids <= existing_ids:
        return None, 'invalid_image_id'

    final_count = len(existing_ids) - len(remove_ids) + len(uploads)
    error_code = _check_post_values(content, visibility, final_count)
    if error_code:
        return None, error_code
    if _is_total_too_large(uploads):
        return None, 'total_too_large'

    return {'content': content, 'visibility': visibility, 'uploads': uploads, 'remove_ids': remove_ids}, None
