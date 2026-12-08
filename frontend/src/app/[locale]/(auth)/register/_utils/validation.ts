// 회원가입 입력값 검사 규칙
import { NICKNAME_PATTERN, normalizeNickname } from "@/utils/nickname";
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

// 입력한 번호에서 숫자와 맨 앞의 +만 남기는 함수 (-, 공백, 괄호 등은 제거)
// 맨 앞의 +는 국가번호를 함께 입력한 것을 알려주기 위해 남기며, 검사에서 오류가 됨
export function sanitizePhone(value: string): string {
  // 전각 숫자(１２３)와 전각 +는 반각으로 변환
  const normalized = value.normalize("NFKC").trim();
  const digits = normalized.replace(/\D/g, "");
  return normalized.startsWith("+") ? `+${digits}` : digits;
}

// Date 객체를 사용자 지역 시간 기준의 YYYY-MM-DD 문자열로 바꾸는 함수
function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// 선택한 연도와 월의 마지막 날짜를 반환하는 함수
export function getDaysInMonth(year: string, month: string): number {
  if (!month) return 31;
  // 연도를 고르기 전에는 2월 29일도 선택할 수 있도록 윤년(2000년)을 기준으로 계산
  return new Date(Date.UTC(Number(year || 2000), Number(month), 0)).getUTCDate();
}

// 선택한 연도, 월, 일을 YYYY-MM-DD 문자열로 합치는 함수 (하나라도 비어 있으면 빈 값)
export function toBirthDate(year: string, month: string, day: string): string {
  if (!year || !month || !day) return "";
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

// 문자열이 달력에 실제로 있는 YYYY-MM-DD 날짜인지 확인하는 함수
function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // 2월 30일처럼 없는 날짜는 다른 날짜로 넘어가거나 변환에 실패함
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// 모든 입력값을 검사해 문제가 있는 항목의 오류 코드를 반환하는 함수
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
