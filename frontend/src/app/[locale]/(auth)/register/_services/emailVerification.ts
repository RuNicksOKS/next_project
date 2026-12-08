// 이메일 인증번호 전송 및 회원가입 API 호출

export type SendCodeResult = "success" | "emailTaken" | "tooMany" | "error";

// 코드적 해석: JSON을 POST로 보내고 성공 여부를 반환하며, 실패하면 HTTP 상태와 오류 코드를 함께 반환
// 기능적 설명: 인증번호 전송과 회원가입 API의 공통 요청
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

// 코드적 해석: 전송을 요청하고 429 상태는 tooMany, email_taken 코드는 emailTaken으로 변환
// 기능적 설명: 입력한 이메일로 인증번호 전송 요청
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

// 코드적 해석: 회원 정보와 인증번호를 함께 보내고 백엔드의 오류 코드를 화면의 결과값으로 변환
// 기능적 설명: 인증번호가 맞으면 계정을 생성하도록 요청
export async function signupWithCode(data: SignupData, code: string): Promise<SignupResult> {
  const result = await postJson("/test/signup/", { ...data, verification_code: code });
  if (result.ok) return "success";
  return SIGNUP_ERRORS[result.code ?? ""] ?? "error";
}
