# 회원 입력값의 서버 검사 규칙 (회원가입, 비밀번호 찾기, 프로필이 함께 사용)
# 화면의 검사(frontend의 register/_utils/validation.ts, countries.ts, validation/nickname.ts)와 같은 규칙이므로 함께 수정해야 함
import re
import unicodedata


EMAIL_PATTERN = re.compile(r'[^\s@]+@[^\s@]+\.[^\s@]+')
EMAIL_MAX_LENGTH = 254
PHONE_PATTERN = re.compile(r'[0-9]{7,15}')
COUNTRY_CODES = frozenset({
    'KR', 'JP', 'US', 'CA', 'CN', 'TW', 'HK', 'SG', 'VN', 'TH', 'PH',
    'ID', 'MY', 'IN', 'AU', 'NZ', 'GB', 'DE', 'FR', 'IT', 'ES',
})


def _is_category(char, categories):
    """기능적 설명: 문자가 지정한 종류(글자, 결합 문자, 숫자 등)에 속하는지 확인한다.

    코드적 해석: 유니코드 분류 코드의 첫 글자(L: 글자, M: 결합 문자, N: 숫자)가 지정한 문자 집합에 들어 있는지 비교한다.

    Args:
        char: 확인할 문자 한 글자.
        categories: 허용할 분류 문자들. 예: 'LM'.

    Returns:
        해당 분류에 속하면 True.
    """
    return unicodedata.category(char)[0] in categories


def is_valid_email(value):
    """기능적 설명: 이메일 형식과 길이가 올바른지 확인한다.

    코드적 해석: 최대 길이 이하인지 확인하고, 이메일 형식 패턴과 문자열 전체가 일치하는지 검사한다.

    Args:
        value: 검사할 이메일.

    Returns:
        올바르면 True.
    """
    return len(value) <= EMAIL_MAX_LENGTH and EMAIL_PATTERN.fullmatch(value) is not None


def is_valid_password(value):
    """기능적 설명: 비밀번호가 규칙(공백 없이 8~64자, 영문, 숫자, 특수문자를 모두 포함)에 맞는지 확인한다.

    코드적 해석: 길이 범위, 공백 포함 여부를 확인하고, 영문, 숫자, 그 외 문자가 각각 하나 이상 있는지 패턴으로 검사한다.

    Args:
        value: 검사할 비밀번호.

    Returns:
        규칙에 맞으면 True.
    """
    return (
        8 <= len(value) <= 64
        and not any(char.isspace() for char in value)
        and all(re.search(pattern, value) for pattern in (r'[A-Za-z]', r'[0-9]', r'[^A-Za-z0-9]'))
    )


def is_valid_name(value):
    """기능적 설명: 이름이 규칙(글자로 시작하는 2~50자, 공백과 . ' · - 허용)에 맞는지 확인한다.

    코드적 해석: 길이 범위를 확인하고, 첫 글자가 글자인지, 나머지가 글자, 결합 문자 또는 허용된 기호인지 검사한다.

    Args:
        value: 검사할 이름.

    Returns:
        규칙에 맞으면 True.
    """
    return (
        2 <= len(value) <= 50
        and _is_category(value[0], 'L')
        and all(_is_category(char, 'LM') or char in " .'·-" for char in value)
    )


def normalize_nickname(value):
    """기능적 설명: 검사와 저장 전에 닉네임을 정리한다. 일본어 키보드로 입력한 전각 공백도 처리한다.

    코드적 해석: 전각 공백(U+3000)을 일반 공백(U+0020)으로 바꾼 뒤 앞뒤의 일반 공백만 제거한다.
    탭 등 다른 공백은 남겨 두어 이후 검사에서 거부되게 한다.

    Args:
        value: 사용자가 입력한 닉네임.

    Returns:
        정리된 닉네임.
    """
    return value.replace('\u3000', ' ').strip(' ')


def is_valid_nickname(value):
    """기능적 설명: 닉네임이 규칙(2~20자의 글자, 숫자, 밑줄, 글자 사이 띄어쓰기 한 칸)에 맞는지 확인한다.

    코드적 해석: 전체 길이를 확인한 뒤 일반 공백으로 나눈 각 조각이 비어 있지 않고
    글자, 숫자, 밑줄로만 이루어졌는지 검사한다. 앞뒤 공백이나 연속 공백은 빈 조각이 생겨 거부된다.

    Args:
        value: 정리된 닉네임.

    Returns:
        규칙에 맞으면 True.
    """
    return 2 <= len(value) <= 20 and all(
        word and all(_is_category(char, 'LN') or char == '_' for char in word)
        for word in value.split(' ')
    )
