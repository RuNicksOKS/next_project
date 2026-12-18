// 게스트 로그인 결과: 성공 / 시도 횟수 초과 / 서버·네트워크 오류
export type GuestLoginResult = "success" | "tooMany" | "error";

/**
 * 기능적 설명: 계정 없이 게스트로 들어가기를 요청한다.
 * 코드적 해석: 게스트 로그인 API에 빈 JSON을 POST로 보낸다(세션 쿠키를 받기 위해 credentials 포함).
 * 응답 상태 코드가 200대면 success, 429면 tooMany, 그 외나 연결 실패는 error로 변환한다.
 *
 * @returns 게스트 로그인 결과 값
 */
export async function guestLogin(): Promise<GuestLoginResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/guest_login/`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    if (response.ok) return "success";
    return response.status === 429 ? "tooMany" : "error";
  } catch {
    return "error";
  }
}
