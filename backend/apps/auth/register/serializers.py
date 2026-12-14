# 회원가입 입력값의 서버 검사 규칙 (여러 기능이 함께 쓰는 규칙은 ../validators.py)
# 화면의 검사(frontend의 register/_utils/validation.ts)와 같은 규칙이므로 함께 수정해야 함
import re
from datetime import date, datetime, timedelta, timezone

from ..validators import (
    COUNTRY_CODES,
    PHONE_PATTERN,
    is_valid_email,
    is_valid_name,
    is_valid_nickname,
    is_valid_password,
    normalize_nickname,
)

BIRTH_DATE_PATTERN = re.compile(r'[0-9]{4}-[0-9]{2}-[0-9]{2}')
MIN_BIRTH_DATE = date(1900, 1, 1)
GENDERS = ('male', 'female')


def parse_birth_date(value):
    """기능적 설명: YYYY-MM-DD 문자열을 허용 범위의 생년월일 날짜로 바꾼다.

    코드적 해석: 형식을 확인하고 실제 존재하는 날짜로 변환한다. 변환한 날짜가 최소 날짜 이상이고
    오늘 이하일 때만 날짜를 반환하며, 형식이 틀리거나 범위를 벗어나면 None을 반환한다.

    Args:
        value: 검사할 날짜 문자열.

    Returns:
        날짜 객체. 올바르지 않으면 None.
    """
    if not BIRTH_DATE_PATTERN.fullmatch(value):
        return None
    try:
        parsed = date.fromisoformat(value)
    except ValueError:
        return None
    # 서버(UTC)보다 날짜가 빠른 지역의 '오늘'도 허용하도록 가장 빠른 시간대(UTC+14)를 기준으로 함
    latest = (datetime.now(timezone.utc) + timedelta(hours=14)).date()
    return parsed if MIN_BIRTH_DATE <= parsed <= latest else None


def validate_signup(data):
    """기능적 설명: 가입 요청 전체를 검사하고 저장에 쓸 정리된 값을 만든다.

    코드적 해석: 모든 항목이 비어 있지 않은 문자열인지 먼저 확인한 뒤, 이메일, 이름, 닉네임은 앞뒤 공백을 정리한다.
    그 다음 항목별 규칙을 순서대로 검사해 처음으로 문제가 있는 항목의 이름을 반환한다. 모두 통과하면 생년월일을 날짜로 바꿔 반환한다.

    Args:
        data: 가입 요청에서 받은 값.

    Returns:
        (정리된 값, 문제가 있는 첫 번째 항목 이름) 튜플. 문제가 없으면 항목 이름은 None이고,
        문제가 있으면 정리된 값이 None이다.
    """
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
