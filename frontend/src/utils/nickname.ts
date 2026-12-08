// 닉네임 규칙: 회원가입과 프로필 편집에서 함께 사용
// 백엔드의 normalize_nickname, is_valid_nickname(apps/auth/register/serializers.py)과 같은 규칙이므로 함께 수정해야 함

export const NICKNAME_MAX_LENGTH = 20;

// 2~20자의 글자, 숫자, 밑줄. 글자 사이의 띄어쓰기는 한 칸씩만 허용
export const NICKNAME_PATTERN = /^(?=.{2,20}$)[\p{L}\p{N}_]+(?: [\p{L}\p{N}_]+)*$/u;

// 코드적 해석: 전각 공백(U+3000)을 일반 공백으로 바꾼 뒤 앞뒤의 일반 공백만 제거
//   (trim()은 탭까지 지워 서버 규칙과 달라짐)
// 기능적 설명: 일본어 키보드 입력을 포함해 검사와 저장 전에 닉네임 정리
export function normalizeNickname(value: string): string {
  return value.replace(/\u3000/g, " ").replace(/^ +| +$/g, "");
}
