export type SendCodeResult = "success" | "emailTaken" | "tooMany" | "error";

/**
 * 기능적 설명: 인증번호 전송과 회원가입 API 호출에 공통으로 쓰는 요청 함수.
 * 코드적 해석: JSON 본문을 POST로 전송한다. 성공하면 { ok: true }를, 실패하면 HTTP 상태와 응답의 오류 코드를 함께 반환한다.
 * 서버에 연결할 수 없거나 응답이 JSON이 아니면 { ok: false }만 반환한다.
 *
 * @param path API 경로
 * @param body 요청 본문 객체
 * @returns 성공 여부와 실패 시 상태 코드, 오류 코드
 */
async function postJson(path: string, body: object): Promise<{ ok: boolean; status?: number; code?: string }> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return { ok: true };

    const data: { code?: string } = await response.json();
    return { ok: false, status: response.status, code: data.code };
  } catch {
    // 서버에 연결할 수 없거나 응답이 JSON이 아닌 경우
    return { ok: false };
  }
}

/**
 * 기능적 설명: 입력한 이메일로 인증번호 전송을 요청한다.
 * 코드적 해석: 전송 API를 호출해 성공이면 success로, 429 상태는 tooMany로, 오류 코드 email_taken은 emailTaken으로 변환한다.
 * 그 외 실패는 error로 처리한다.
 *
 * @param email 인증번호를 받을 이메일
 * @returns 전송 결과
 */
export async function sendVerificationCode(email: string): Promise<SendCodeResult> {
  const result = await postJson("/test/send_verification_email/", { email });
  if (result.ok) return "success";
  if (result.status === 429) return "tooMany";
  return result.code === "email_taken" ? "emailTaken" : "error";
}

// 가입 화면에서 입력한 회원 정보
export type SignupData = {
  email: string;
  password: string;
  confirmPassword: string;
  username: string;
  nickname: string;
  gender: string;
  birthDate: string;
  country: string;
  phone: string;
};

export type SignupResult = "success" | "invalidCode" | "tooManyAttempts" | "expired" | "emailTaken" | "invalidInput" | "error";

// 백엔드의 오류 코드와 화면의 결과값 연결
const SIGNUP_ERRORS: Record<string, SignupResult> = {
  invalid_code: "invalidCode",
  too_many_attempts: "tooManyAttempts",
  expired: "expired",
  email_taken: "emailTaken",
  invalid_input: "invalidInput",
};

/**
 * 기능적 설명: 인증번호가 맞으면 계정을 생성하도록 회원가입을 요청한다.
 * 코드적 해석: 회원 정보에 인증번호를 더해 가입 API로 보낸다. 성공하면 success를,
 * 실패하면 응답의 오류 코드를 화면에서 쓰는 결과값으로 변환하고 알 수 없는 코드는 error로 처리한다.
 *
 * @param data 가입 화면에서 입력한 회원 정보
 * @param code 이메일로 받은 인증번호
 * @returns 가입 결과
 */
export async function signupWithCode(data: SignupData, code: string): Promise<SignupResult> {
  const result = await postJson("/test/signup/", { ...data, verification_code: code });
  if (result.ok) return "success";
  return SIGNUP_ERRORS[result.code ?? ""] ?? "error";
}
