export type ResetPasswordResult = "success" | "invalidToken" | "expired" | "invalidPassword" | "mismatch" | "error";

// 백엔드의 오류 코드와 화면의 결과값 연결
const RESET_ERRORS: Record<string, ResetPasswordResult> = {
  invalid_token: "invalidToken",
  expired: "expired",
  invalid_password: "invalidPassword",
  password_mismatch: "mismatch",
};

/**
 * 기능적 설명: 재설정 토큰으로 비밀번호 변경을 요청한다.
 * 코드적 해석: 토큰과 새 비밀번호를 서버에 보낸다. 성공하면 success를, 실패하면 응답의 오류 코드를
 * 화면에서 쓰는 결과값으로 변환해 돌려주며 알 수 없는 코드나 연결 오류는 error로 처리한다.
 *
 * @param token 재설정 링크의 토큰
 * @param password 새 비밀번호
 * @param confirmPassword 새 비밀번호 확인값
 * @returns 변경 결과
 */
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
