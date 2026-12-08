// 닉네임 변경 API 호출
import { fetchSession, type SessionUser } from "@/services/session";

// 화면에 표시할 오류 종류 (번역 파일의 profile.nickname.errors 항목 이름)
export type NicknameError = "format" | "tooMany" | "failed";

export type NicknameResult =
  | { status: "success"; user: SessionUser }
  | { status: "anonymous" }
  | { status: "error"; error: NicknameError };

// 코드적 해석: 최신 CSRF 토큰을 조회해 PATCH로 요청하고, 응답 상태와 오류 코드를 화면용 결과로 변환
// 기능적 설명: 본인 닉네임 변경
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
