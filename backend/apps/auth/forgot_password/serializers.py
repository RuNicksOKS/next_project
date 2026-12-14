# 비밀번호 찾기 및 재설정 API의 입력값 검사
from django.core import signing
from rest_framework import serializers

from ..validators import COUNTRY_CODES, PHONE_PATTERN, is_valid_email, is_valid_password

# 번호 조회 결과에서 발급하는 계정 선택값의 서명 구분자와 유효 시간(초)
SELECTION_SALT = 'password-reset-selection'
SELECTION_MAX_AGE = 5 * 60


def make_account_selection(user_id):
    """기능적 설명: 화면에 이메일 전체를 넘기지 않고도 링크를 받을 계정을 지정할 수 있는 선택값을 만든다.

    코드적 해석: 회원 ID를 SECRET_KEY로 서명하고 발급 시각을 함께 담은 문자열로 변환한다.
    서명이 있어 사용자가 값을 위조하면 이후 검증에서 걸러진다.

    Args:
        user_id: 선택값으로 만들 회원의 ID.

    Returns:
        서명된 선택값 문자열.
    """
    return signing.dumps(user_id, salt=SELECTION_SALT)


class AccountLookupSerializer(serializers.Serializer):
    """기능적 설명: 핸드폰 번호로 계정을 찾는 요청의 입력값을 검사한다.

    코드적 해석: 국가 코드는 허용 목록 안의 값인지, 번호는 숫자 자릿수 패턴에 맞는지 확인한다.
    """

    country = serializers.ChoiceField(choices=sorted(COUNTRY_CODES))
    phone = serializers.CharField()

    def validate_phone(self, value):
        """기능적 설명: 형식이 잘못된 번호의 조회를 차단한다.

        코드적 해석: 전체 문자열이 회원가입과 같은 번호 패턴과 일치하는지 확인하고, 아니면 검증 오류를 발생시킨다.

        Args:
            value: 입력된 핸드폰 번호.

        Returns:
            검증을 통과한 번호.

        Raises:
            serializers.ValidationError: 번호 형식이 올바르지 않을 때.
        """
        if not PHONE_PATTERN.fullmatch(value):
            raise serializers.ValidationError('핸드폰 번호 형식이 올바르지 않습니다.')
        return value


class ResetLinkRequestSerializer(serializers.Serializer):
    """기능적 설명: 재설정 링크 전송 요청이 이메일 입력 방식인지, 번호 조회 후 선택 방식인지 구분하고 검사한다.

    코드적 해석: email과 selection 중 정확히 하나만 받는다. selection은 서명을 풀어 회원 ID로 변환한다.
    """

    email = serializers.CharField(required=False)
    selection = serializers.CharField(required=False)

    def validate_email(self, value):
        """기능적 설명: 잘못된 이메일 주소의 요청을 차단한다.

        코드적 해석: 회원가입과 같은 이메일 길이 및 형식 검사를 적용하고, 맞지 않으면 검증 오류를 발생시킨다.

        Args:
            value: 입력된 이메일.

        Returns:
            검증을 통과한 이메일.

        Raises:
            serializers.ValidationError: 이메일 형식이 올바르지 않을 때.
        """
        if not is_valid_email(value):
            raise serializers.ValidationError('올바른 이메일 형식이 아닙니다.')
        return value

    def validate_selection(self, value):
        """기능적 설명: 번호 조회를 거쳐 발급한 선택값만 허용한다.

        코드적 해석: 서명과 유효 시간을 확인해 통과하면 담겨 있던 회원 ID를 반환하고,
        위조되었거나 만료되었으면 검증 오류를 발생시킨다.

        Args:
            value: 화면이 보낸 선택값.

        Returns:
            선택값에 담겨 있던 회원 ID.

        Raises:
            serializers.ValidationError: 선택값이 위조되었거나 만료되었을 때.
        """
        try:
            return signing.loads(value, salt=SELECTION_SALT, max_age=SELECTION_MAX_AGE)
        except signing.BadSignature:
            # 만료 오류(SignatureExpired)도 BadSignature의 하위 클래스
            raise serializers.ValidationError('선택 정보가 만료되었거나 올바르지 않습니다.')

    def validate(self, attrs):
        """기능적 설명: 링크를 받을 계정을 지정하는 방법을 하나로 제한한다.

        코드적 해석: email과 selection의 존재 여부가 같으면(둘 다 있거나 둘 다 없으면) 검증 오류를 발생시킨다.

        Args:
            attrs: 개별 항목 검증을 통과한 값.

        Returns:
            그대로의 검증된 값.

        Raises:
            serializers.ValidationError: 두 값 중 하나만 보내지 않았을 때.
        """
        if ('email' in attrs) == ('selection' in attrs):
            raise serializers.ValidationError('email과 selection 중 하나만 보내야 합니다.')
        return attrs


class PasswordResetSerializer(serializers.Serializer):
    """기능적 설명: 새 비밀번호 설정 요청의 입력값을 검사한다. 회원가입과 같은 비밀번호 규칙을 적용한다.

    코드적 해석: 비밀번호는 앞뒤 공백을 제거하지 않은 원문 그대로 규칙 검사와 일치 확인을 수행한다.
    """

    token = serializers.CharField()
    new_password = serializers.CharField(trim_whitespace=False)
    confirm_password = serializers.CharField(trim_whitespace=False)

    def validate_new_password(self, value):
        """기능적 설명: 약한 비밀번호로의 변경을 차단한다.

        코드적 해석: 공백 없는 8~64자이며 영문, 숫자, 특수문자를 포함하는지 확인하고, 아니면 검증 오류를 발생시킨다.

        Args:
            value: 입력된 새 비밀번호.

        Returns:
            검증을 통과한 비밀번호.

        Raises:
            serializers.ValidationError: 비밀번호 규칙에 맞지 않을 때.
        """
        if not is_valid_password(value):
            raise serializers.ValidationError('비밀번호 규칙에 맞지 않습니다.')
        return value

    def validate(self, attrs):
        """기능적 설명: 비밀번호 입력 실수를 방지한다.

        코드적 해석: 확인값이 새 비밀번호와 다르면 confirm_password 항목에 오류를 지정해 검증 오류를 발생시킨다.

        Args:
            attrs: 개별 항목 검증을 통과한 값.

        Returns:
            그대로의 검증된 값.

        Raises:
            serializers.ValidationError: 새 비밀번호와 확인값이 다를 때.
        """
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': '비밀번호가 일치하지 않습니다.'})
        return attrs
