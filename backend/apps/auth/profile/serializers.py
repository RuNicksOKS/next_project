# 프로필 사진의 검사와 변환
from io import BytesIO

from PIL import Image, ImageOps

MAX_FILE_SIZE = 15 * 1024 * 1024
# 파일은 작아도 펼치면 메모리를 크게 쓰는 이미지를 막기 위한 가로x세로 상한
MAX_PIXELS = 50_000_000
ALLOWED_FORMATS = ('JPEG', 'PNG', 'WEBP')
OUTPUT_SIZE = 512


# 코드적 해석: 파일 이름이나 Content-Type이 아닌 내용으로 형식을 판별하고, 촬영 방향을 반영한 뒤
#   가운데를 정사각형으로 잘라 최대 512px WebP로 다시 인코딩 (원본의 EXIF 등 부가 정보는 옮기지 않음)
# 기능적 설명: 업로드 파일을 저장해도 안전한 프로필 사진으로 변환. 반환값은 (WebP 바이트, 오류 코드)
def convert_profile_image(upload):
    if upload is None:
        return None, 'file_required'
    if upload.size > MAX_FILE_SIZE:
        return None, 'file_too_large'

    try:
        with Image.open(upload, formats=ALLOWED_FORMATS) as source:
            if source.width * source.height > MAX_PIXELS:
                return None, 'invalid_image'

            image = ImageOps.exif_transpose(source)
            mode = 'RGBA' if image.has_transparency_data else 'RGB'
            image = image.convert(mode)

            side = min(image.width, image.height, OUTPUT_SIZE)
            image = ImageOps.fit(image, (side, side), method=Image.Resampling.LANCZOS)

            output = BytesIO()
            image.save(output, format='WEBP', quality=85)
    # 이미지가 아니거나 손상된 파일에서 Pillow가 내는 예외들
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError):
        return None, 'invalid_image'

    return output.getvalue(), None
