// 로그인 API 호출

// 로그인 결과: 성공 / 계정 정보 불일치 / 서버·네트워크 오류
export type LoginResult = "success" | "invalid" | "error";

// 이메일과 비밀번호를 백엔드에 보내고 로그인 결과를 반환하는 함수
export async function login(email: string, password: string): Promise<LoginResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) return "success";
    // 401은 DB에 계정이 없거나 비밀번호가 틀린 경우
    return response.status === 401 ? "invalid" : "error";
  } catch {
    // 서버에 연결할 수 없는 경우
    return "error";
  }
}
