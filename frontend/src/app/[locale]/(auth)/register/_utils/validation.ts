import { NICKNAME_PATTERN, normalizeNickname } from "@/validation/nickname";
import { COUNTRIES } from "./countries";

// 회원가입 폼의 입력값
export type RegisterValues = {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  nickname: string;
  gender: string;
  birthDate: string;
  country: string;
  phone: string;
};

export type RegisterField = keyof RegisterValues;

// 번역 파일(register.json)의 errors 항목과 일치하는 오류 코드
export type RegisterError =
  | "emailRequired"
  | "emailFormat"
  | "passwordRequired"
  | "passwordFormat"
  | "confirmRequired"
  | "confirmMismatch"
  | "nameRequired"
  | "nameFormat"
  | "nicknameRequired"
  | "nicknameFormat"
  | "genderRequired"
  | "birthDateRequired"
  | "birthDateRange"
  | "countryRequired"
  | "phoneRequired"
  | "phoneFormat";

export type RegisterErrors = Partial<Record<RegisterField, RegisterError>>;

export const GENDERS = ["male", "female"] as const;

export const MIN_BIRTH_DATE = "1900-01-01";

// DB의 이메일 컬럼 최대 길이
export const EMAIL_MAX_LENGTH = 254;

export const PASSWORD_MAX_LENGTH = 64;

export const NAME_MAX_LENGTH = 50;

// 백엔드의 이메일 형식 검사와 같은 규칙
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 공백 없이 8~64자, 영문·숫자·특수문자를 각각 1개 이상 포함
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d])\S{8,64}$/;

// 글자로 시작하는 2~50자 (공백과 . ' · - 허용, 숫자는 불가)
const NAME_PATTERN = /^(?=.{2,50}$)\p{L}[\p{L}\p{M} .'·-]*$/u;

// 여러 나라의 번호를 받기 위해 자릿수만 확인: 7~15자리 숫자 (국가번호는 국가 선택칸에서 지정)
export const PHONE_PATTERN = /^\d{7,15}$/;

/**
 * 기능적 설명: 입력한 번호에서 숫자와 맨 앞의 +만 남긴다. 맨 앞의 +는 국가번호를 함께 입력했음을 알리기 위해 남기며, 이후 검사에서 오류로 처리된다.
 * 코드적 해석: 전각 문자를 반각으로 바꾸고 앞뒤 공백을 제거한 뒤, 숫자가 아닌 문자(-, 공백, 괄호 등)를 모두 지운다.
 * 원래 값이 +로 시작했다면 결과 앞에 +를 다시 붙인다.
 *
 * @param value 사용자가 입력한 번호 문자열
 * @returns 정리된 번호 문자열
 */
export function sanitizePhone(value: string): string {
  // 전각 숫자(１２３)와 전각 +는 반각으로 변환
  const normalized = value.normalize("NFKC").trim();
  const digits = normalized.replace(/\D/g, "");
  return normalized.startsWith("+") ? `+${digits}` : digits;
}

/**
 * 기능적 설명: 날짜를 사용자 지역 시간 기준의 YYYY-MM-DD 문자열로 바꾼다.
 * 코드적 해석: 연, 월, 일을 지역 시간 기준으로 꺼내고 월과 일은 두 자리가 되도록 앞에 0을 채워 이어 붙인다.
 *
 * @param date 변환할 날짜
 * @returns YYYY-MM-DD 문자열
 */
function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * 기능적 설명: 선택한 연도와 월의 마지막 날짜(일 수)를 구해 생년월일의 일 선택지 개수를 정한다.
 * 코드적 해석: 월이 없으면 31을 반환한다. 있으면 다음 달의 0일(= 해당 월의 마지막 날)을 UTC 기준으로 만들어 일 수를 읽는다.
 *
 * @param year 선택한 연도(미선택이면 빈 문자열)
 * @param month 선택한 월(미선택이면 빈 문자열)
 * @returns 해당 월의 일 수
 */
export function getDaysInMonth(year: string, month: string): number {
  if (!month) return 31;
  // 연도를 고르기 전에는 2월 29일도 선택할 수 있도록 윤년(2000년)을 기준으로 계산
  return new Date(Date.UTC(Number(year || 2000), Number(month), 0)).getUTCDate();
}

/**
 * 기능적 설명: 따로 선택한 연도, 월, 일을 하나의 생년월일 문자열로 합친다.
 * 코드적 해석: 셋 중 하나라도 비어 있으면 빈 문자열을 반환하고, 모두 있으면 월과 일을 두 자리로 맞춰 YYYY-MM-DD로 이어 붙인다.
 *
 * @param year 연도
 * @param month 월
 * @param day 일
 * @returns YYYY-MM-DD 문자열 또는 빈 문자열
 */
export function toBirthDate(year: string, month: string, day: string): string {
  if (!year || !month || !day) return "";
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

/**
 * 기능적 설명: 문자열이 달력에 실제로 존재하는 YYYY-MM-DD 날짜인지 확인한다.
 * 코드적 해석: 먼저 형식(숫자 4-2-2자리)을 검사한 뒤 날짜로 변환한다. 변환에 성공하고, 다시 문자열로 바꾼 값이 원래 값과 같을 때만 true를 반환한다.
 *
 * @param value 검사할 문자열
 * @returns 실제 존재하는 날짜이면 true
 */
function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // 2월 30일처럼 없는 날짜는 다른 날짜로 넘어가거나 변환에 실패함
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * 기능적 설명: 회원가입 입력값 전체를 검사해 문제가 있는 항목의 오류 코드를 모아 돌려준다.
 * 코드적 해석: 이메일, 비밀번호, 확인값, 이름, 닉네임, 성별, 생년월일, 국가, 번호 순서로 항목마다
 * 비어 있는지와 형식이 맞는지를 확인하고, 문제가 있는 항목만 errors 객체에 담는다. 오류가 없으면 빈 객체를 반환한다.
 *
 * @param values 폼의 입력값
 * @param today 생년월일 상한을 계산할 기준일(기본값은 현재 시각)
 * @returns 항목별 오류 코드
 */
export function validateRegister(values: RegisterValues, today: Date = new Date()): RegisterErrors {
  const errors: RegisterErrors = {};
  const email = values.email.trim();
  const name = values.name.trim();

  if (!email) errors.email = "emailRequired";
  else if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) errors.email = "emailFormat";

  if (!values.password) errors.password = "passwordRequired";
  else if (!PASSWORD_PATTERN.test(values.password)) errors.password = "passwordFormat";

  if (!values.confirmPassword) errors.confirmPassword = "confirmRequired";
  else if (values.confirmPassword !== values.password) errors.confirmPassword = "confirmMismatch";

  if (!name) errors.name = "nameRequired";
  else if (!NAME_PATTERN.test(name)) errors.name = "nameFormat";

  const nickname = normalizeNickname(values.nickname);
  if (!nickname) errors.nickname = "nicknameRequired";
  else if (!NICKNAME_PATTERN.test(nickname)) errors.nickname = "nicknameFormat";

  if (!(GENDERS as readonly string[]).includes(values.gender)) errors.gender = "genderRequired";

  // 연도, 월, 일을 모두 선택하지 않으면 빈 값이 전달됨
  if (!isRealDate(values.birthDate)) errors.birthDate = "birthDateRequired";
  else if (values.birthDate < MIN_BIRTH_DATE || values.birthDate > toDateString(today)) errors.birthDate = "birthDateRange";

  if (!COUNTRIES.some(({ code }) => code === values.country)) errors.country = "countryRequired";

  if (!values.phone) errors.phone = "phoneRequired";
  else if (!PHONE_PATTERN.test(values.phone)) errors.phone = "phoneFormat";

  return errors;
}
