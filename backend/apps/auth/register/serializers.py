# 회원가입 입력값의 서버 검사 규칙
# 화면의 검사(frontend의 register/_utils/validation.ts, countries.ts)와 같은 규칙이므로 함께 수정해야 함
import re
import unicodedata
from datetime import date, datetime, timedelta, timezone


EMAIL_PATTERN = re.compile(r'[^\s@]+@[^\s@]+\.[^\s@]+')
EMAIL_MAX_LENGTH = 254
PHONE_PATTERN = re.compile(r'[0-9]{7,15}')
BIRTH_DATE_PATTERN = re.compile(r'[0-9]{4}-[0-9]{2}-[0-9]{2}')
MIN_BIRTH_DATE = date(1900, 1, 1)
GENDERS = ('male', 'female')
COUNTRY_CODES = frozenset({
    'KR', 'JP', 'US', 'CA', 'CN', 'TW', 'HK', 'SG', 'VN', 'TH', 'PH',
    'ID', 'MY', 'IN', 'AU', 'NZ', 'GB', 'DE', 'FR', 'IT', 'ES',
})


# 문자가 지정한 유니코드 분류(L: 글자, M: 결합 문자, N: 숫자)에 속하는지 확인하는 함수
def _is_category(char, categories):
    return unicodedata.category(char)[0] in categories


# 이메일 형식과 길이를 확인하는 함수
def is_valid_email(value):
    return len(value) <= EMAIL_MAX_LENGTH and EMAIL_PATTERN.fullmatch(value) is not None


# 공백 없이 8~64자이며 영문, 숫자, 특수문자를 모두 포함하는지 확인하는 함수
def is_valid_password(value):
    return (
        8 <= len(value) <= 64
        and not any(char.isspace() for char in value)
        and all(re.search(pattern, value) for pattern in (r'[A-Za-z]', r'[0-9]', r'[^A-Za-z0-9]'))
    )


# 글자로 시작하는 2~50자의 이름인지 확인하는 함수 (공백과 . ' · - 허용)
def is_valid_name(value):
    return (
        2 <= len(value) <= 50
        and _is_category(value[0], 'L')
        and all(_is_category(char, 'LM') or char in " .'·-" for char in value)
    )


# 코드적 해석: 전각 공백(U+3000)을 일반 공백(U+0020)으로 바꾼 뒤 앞뒤 공백 제거 (탭 등은 남겨 검사에서 거부)
# 기능적 설명: 일본어 키보드 입력을 포함해 검사와 저장 전에 닉네임 정리
def normalize_nickname(value):
    return value.replace('\u3000', ' ').strip(' ')


# 코드적 해석: 전체 길이를 확인하고 일반 공백으로 나눈 각 조각이 비어 있지 않은 글자, 숫자, 밑줄인지 확인
#   (앞뒤 공백이나 연속 공백은 빈 조각이 생겨 거부)
# 기능적 설명: 글자 사이의 띄어쓰기 한 칸을 허용하는 2~20자 닉네임 검사
def is_valid_nickname(value):
    return 2 <= len(value) <= 20 and all(
        word and all(_is_category(char, 'LN') or char == '_' for char in word)
        for word in value.split(' ')
    )


# YYYY-MM-DD 문자열을 허용 범위의 날짜로 바꾸는 함수 (잘못된 값이면 None)
def parse_birth_date(value):
    if not BIRTH_DATE_PATTERN.fullmatch(value):
        return None
    try:
        parsed = date.fromisoformat(value)
    except ValueError:
        return None
    # 서버(UTC)보다 날짜가 빠른 지역의 '오늘'도 허용하도록 가장 빠른 시간대(UTC+14)를 기준으로 함
    latest = (datetime.now(timezone.utc) + timedelta(hours=14)).date()
    return parsed if MIN_BIRTH_DATE <= parsed <= latest else None


# 가입 요청 전체를 검사해 (정리된 값, 문제가 있는 첫 번째 항목 이름)을 반환하는 함수
def validate_signup(data):
    fields = ('email', 'password', 'confirmPassword', 'username', 'nickname',
              'gender', 'birthDate', 'country', 'phone', 'verification_code')
    # 모든 항목은 비어 있지 않은 문자열이어야 함
    for field in fields:
        if not isinstance(data.get(field), str) or not data[field]:
            return None, field

    cleaned = {field: data[field] for field in fields}
    cleaned['email'] = cleaned['email'].strip()
    cleaned['username'] = cleaned['username'].strip()
    cleaned['nickname'] = normalize_nickname(cleaned['nickname'])
    birth_date = parse_birth_date(cleaned['birthDate'])

    checks = (
        ('email', is_valid_email(cleaned['email'])),
        ('password', is_valid_password(cleaned['password'])),
        ('confirmPassword', cleaned['confirmPassword'] == cleaned['password']),
        ('username', is_valid_name(cleaned['username'])),
        ('nickname', is_valid_nickname(cleaned['nickname'])),
        ('gender', cleaned['gender'] in GENDERS),
        ('birthDate', birth_date is not None),
        ('country', cleaned['country'] in COUNTRY_CODES),
        ('phone', PHONE_PATTERN.fullmatch(cleaned['phone']) is not None),
    )
    for field, is_valid in checks:
        if not is_valid:
            return None, field

    cleaned['birthDate'] = birth_date
    return cleaned, None
