// 로그인 결과: 성공 / 계정 정보 불일치 / 시도 횟수 초과 / 서버·네트워크 오류
export type LoginResult = "success" | "invalid" | "tooMany" | "error";

/**
 * 기능적 설명: 이메일과 비밀번호로 로그인을 요청하고 결과를 구분 가능한 값으로 돌려준다.
 * 코드적 해석: 로그인 API에 POST 요청을 보낸다(세션 쿠키를 받기 위해 credentials 포함).
 * 응답 상태 코드가 200대면 success, 429면 tooMany, 401이면 invalid, 그 외나 연결 실패는 error로 변환한다.
 *
 * @param email 로그인 이메일
 * @param password 로그인 비밀번호
 * @returns 로그인 결과 값
 */
export async function login(email: string, password: string): Promise<LoginResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/login/`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) return "success";
    if (response.status === 429) return "tooMany";
    // 401은 DB에 계정이 없거나 비밀번호가 틀린 경우
    return response.status === 401 ? "invalid" : "error";
  } catch {
    // 서버에 연결할 수 없는 경우
    return "error";
  }
}
