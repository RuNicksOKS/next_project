// 이메일 인증번호 전송 및 회원가입 API 호출

export type SendCodeResult = "success" | "emailTaken" | "error";

// 백엔드에 JSON을 보내고 성공 여부와 오류 코드를 반환하는 함수
async function postJson(path: string, body: object): Promise<{ ok: boolean; code?: string }> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return { ok: true };

    const data: { code?: string } = await response.json();
    return { ok: false, code: data.code };
  } catch {
    // 서버에 연결할 수 없거나 응답이 JSON이 아닌 경우
    return { ok: false };
  }
}

// 입력한 이메일로 인증번호 전송을 요청하는 함수
export async function sendVerificationCode(email: string): Promise<SendCodeResult> {
  const result = await postJson("/test/send_verification_email/", { email });
  if (result.ok) return "success";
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

export type SignupResult = "success" | "invalidCode" | "expired" | "emailTaken" | "invalidInput" | "error";

// 백엔드의 오류 코드와 화면의 결과값 연결
const SIGNUP_ERRORS: Record<string, SignupResult> = {
  invalid_code: "invalidCode",
  expired: "expired",
  email_taken: "emailTaken",
  invalid_input: "invalidInput",
};

// 인증번호와 회원 정보를 함께 보내, 번호가 맞으면 계정을 생성하도록 요청하는 함수
export async function signupWithCode(data: SignupData, code: string): Promise<SignupResult> {
  const result = await postJson("/test/signup/", { ...data, verification_code: code });
  if (result.ok) return "success";
  return SIGNUP_ERRORS[result.code ?? ""] ?? "error";
}
