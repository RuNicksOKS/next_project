import { fetchSession, type SessionUser } from "@/api/session";

// 화면에 표시할 오류 종류 (번역 파일의 profile.nickname.errors 항목 이름)
export type NicknameError = "format" | "tooMany" | "failed";

export type NicknameResult =
  | { status: "success"; user: SessionUser }
  | { status: "anonymous" }
  | { status: "error"; error: NicknameError };

/**
 * 기능적 설명: 본인의 닉네임을 변경한다.
 * 코드적 해석: 먼저 세션을 조회해 최신 CSRF 토큰을 얻고(비로그인이나 조회 실패면 바로 결과 반환), PATCH로 변경을 요청한다.
 * 응답 상태 401은 anonymous, 429는 tooMany, 성공이면 갱신된 회원 정보를 돌려주고, 오류 코드 invalid_nickname은 format, 그 외 실패는 failed로 변환한다.
 *
 * @param nickname 새 닉네임
 * @returns 변경 결과
 */
export async function updateNickname(nickname: string): Promise<NicknameResult> {
  const session = await fetchSession();
  if (session.status === "anonymous") return { status: "anonymous" };
  if (session.status === "error") return { status: "error", error: "failed" };

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/profile/nickname/`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-CSRFToken": session.csrfToken },
      body: JSON.stringify({ nickname }),
    });

    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 429) return { status: "error", error: "tooMany" };

    const data = await response.json();
    if (response.ok) return { status: "success", user: data.user };
    if (data.code === "invalid_nickname") return { status: "error", error: "format" };
    return { status: "error", error: "failed" };
  } catch {
    return { status: "error", error: "failed" };
  }
}
