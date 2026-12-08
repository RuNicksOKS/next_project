// 로그인 상태 확인과 로그아웃 API 호출
// 세션 쿠키를 주고받아야 하므로 모든 요청에 credentials: "include"를 지정

// 로그인한 회원 정보
export type SessionUser = {
  id: number;
  email: string;
  nickname: string;
  username: string;
  // 프로필 사진의 전체 주소 (사진이 없으면 null)
  profile_image_url: string | null;
};

// 로그인 상태: 로그인함 / 로그인하지 않음 / 서버·네트워크 오류
export type SessionResult =
  | { status: "authenticated"; user: SessionUser; csrfToken: string }
  | { status: "anonymous" }
  | { status: "error" };

// 코드적 해석: /test/me/를 캐시 없이 조회해 200은 회원 정보, 401은 비로그인, 그 외는 오류로 변환
// 기능적 설명: 현재 브라우저의 로그인 상태 확인
export async function fetchSession(): Promise<SessionResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/me/`, {
      credentials: "include",
      cache: "no-store",
    });

    if (response.status === 401) return { status: "anonymous" };
    if (!response.ok) return { status: "error" };

    const data = await response.json();
    return { status: "authenticated", user: data.user, csrfToken: data.csrf_token };
  } catch {
    return { status: "error" };
  }
}

// 코드적 해석: 최신 CSRF 토큰을 조회한 뒤 X-CSRFToken 헤더로 로그아웃 요청. 이미 비로그인이면 성공 처리
// 기능적 설명: 로그아웃 요청 후 성공 여부 반환
export async function logout(): Promise<boolean> {
  const session = await fetchSession();
  if (session.status === "anonymous") return true;
  if (session.status === "error") return false;

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/logout/`, {
      method: "POST",
      credentials: "include",
      headers: { "X-CSRFToken": session.csrfToken },
    });

    return response.ok || response.status === 401;
  } catch {
    return false;
  }
}
