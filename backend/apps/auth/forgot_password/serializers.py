# 비밀번호 찾기 및 재설정 API의 입력값 검사
from django.core import signing
from rest_framework import serializers

from ..register.serializers import COUNTRY_CODES, PHONE_PATTERN, is_valid_email, is_valid_password

# 번호 조회 결과에서 발급하는 계정 선택값의 서명 구분자와 유효 시간(초)
SELECTION_SALT = 'password-reset-selection'
SELECTION_MAX_AGE = 5 * 60


# 코드적 해석: 회원 ID를 SECRET_KEY로 서명하고 발급 시각을 함께 담은 문자열로 변환
# 기능적 설명: 화면에 이메일 전체를 넘기지 않고도 링크를 받을 계정을 지정할 수 있는 선택값 생성
def make_account_selection(user_id):
    return signing.dumps(user_id, salt=SELECTION_SALT)


# 코드적 해석: 국가 코드는 허용 목록, 번호는 숫자 자릿수 패턴으로 검사
# 기능적 설명: 핸드폰 번호로 계정을 찾는 요청의 입력값 검사
class AccountLookupSerializer(serializers.Serializer):
    country = serializers.ChoiceField(choices=sorted(COUNTRY_CODES))
    phone = serializers.CharField()

    # 코드적 해석: 전체 문자열이 회원가입과 같은 번호 패턴과 일치하는지 확인
    # 기능적 설명: 형식이 잘못된 번호의 조회 차단
    def validate_phone(self, value):
        if not PHONE_PATTERN.fullmatch(value):
            raise serializers.ValidationError('핸드폰 번호 형식이 올바르지 않습니다.')
        return value


# 코드적 해석: email과 selection 중 정확히 하나만 받고, selection은 서명을 풀어 회원 ID로 변환
# 기능적 설명: 재설정 링크 전송 요청이 이메일 방식인지 번호 조회 후 선택 방식인지 구분하고 검사
class ResetLinkRequestSerializer(serializers.Serializer):
    email = serializers.CharField(required=False)
    selection = serializers.CharField(required=False)

    # 코드적 해석: 회원가입과 같은 이메일 길이 및 형식 검사 적용
    # 기능적 설명: 잘못된 이메일 주소의 요청 차단
    def validate_email(self, value):
        if not is_valid_email(value):
            raise serializers.ValidationError('올바른 이메일 형식이 아닙니다.')
        return value

    # 코드적 해석: 서명과 유효 시간을 확인하며, 위조되었거나 만료되면 검증 오류 발생
    # 기능적 설명: 번호 조회를 거쳐 발급한 선택값만 허용
    def validate_selection(self, value):
        try:
            return signing.loads(value, salt=SELECTION_SALT, max_age=SELECTION_MAX_AGE)
        except signing.BadSignature:
            # 만료 오류(SignatureExpired)도 BadSignature의 하위 클래스
            raise serializers.ValidationError('선택 정보가 만료되었거나 올바르지 않습니다.')

    # 코드적 해석: 두 값의 존재 여부가 같으면(둘 다 있거나 둘 다 없으면) 오류 처리
    # 기능적 설명: 링크를 받을 계정을 지정하는 방법을 하나로 제한
    def validate(self, attrs):
        if ('email' in attrs) == ('selection' in attrs):
            raise serializers.ValidationError('email과 selection 중 하나만 보내야 합니다.')
        return attrs


# 코드적 해석: 비밀번호는 앞뒤 공백을 제거하지 않은 원문으로 규칙 검사와 일치 확인 수행
# 기능적 설명: 새 비밀번호에 회원가입과 같은 규칙 적용
class PasswordResetSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(trim_whitespace=False)
    confirm_password = serializers.CharField(trim_whitespace=False)

    # 코드적 해석: 공백 없는 8~64자이며 영문, 숫자, 특수문자를 포함하는지 확인
    # 기능적 설명: 약한 비밀번호로의 변경 차단
    def validate_new_password(self, value):
        if not is_valid_password(value):
            raise serializers.ValidationError('비밀번호 규칙에 맞지 않습니다.')
        return value

    # 코드적 해석: 확인값이 새 비밀번호와 다르면 confirm_password 항목에 오류 지정
    # 기능적 설명: 비밀번호 입력 실수 방지
    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': '비밀번호가 일치하지 않습니다.'})
        return attrs
