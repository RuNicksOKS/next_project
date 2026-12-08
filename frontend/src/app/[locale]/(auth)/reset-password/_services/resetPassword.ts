// 새 비밀번호 설정 API 호출

export type ResetPasswordResult = "success" | "invalidToken" | "expired" | "invalidPassword" | "mismatch" | "error";

// 백엔드의 오류 코드와 화면의 결과값 연결
const RESET_ERRORS: Record<string, ResetPasswordResult> = {
  invalid_token: "invalidToken",
  expired: "expired",
  invalid_password: "invalidPassword",
  password_mismatch: "mismatch",
};

// 코드적 해석: 토큰과 새 비밀번호를 보내고 실패 응답의 오류 코드를 화면용 결과값으로 변환
// 기능적 설명: 재설정 토큰으로 비밀번호 변경 요청
export async function resetPassword(token: string, password: string, confirmPassword: string): Promise<ResetPasswordResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/reset_password/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, new_password: password, confirm_password: confirmPassword }),
    });
    if (response.ok) return "success";

    const data: { code?: string } = await response.json();
    return RESET_ERRORS[data.code ?? ""] ?? "error";
  } catch {
    // 서버에 연결할 수 없거나 응답이 JSON이 아닌 경우
    return "error";
  }
}
