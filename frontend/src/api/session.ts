// 로그인 상태 확인과 로그아웃 API 호출
// 세션 쿠키를 주고받아야 하므로 모든 요청에 credentials: "include"를 지정

// 로그인한 회원 정보
export type SessionUser = {
  id: number;
  // 회원마다 고유한 코드 (프로필 주소에 사용)
  user_code: string;
  email: string;
  nickname: string;
  username: string;
  // 프로필 사진의 전체 주소 (사진이 없으면 null)
  profile_image_url: string | null;
};

// 로그인 상태: 로그인함 / 게스트 / 로그인하지 않음 / 서버·네트워크 오류
export type SessionResult =
  | { status: "authenticated"; user: SessionUser; csrfToken: string }
  | { status: "guest"; csrfToken: string }
  | { status: "anonymous" }
  | { status: "error" };

/**
 * 기능적 설명: 현재 브라우저의 로그인 상태를 확인한다.
 * 코드적 해석: 내 정보 API를 캐시 없이 조회한다. 성공(200대)이면 CSRF 토큰과 함께 게스트는 guest로, 회원은 회원 정보를 담아 authenticated로,
 * 401이면 anonymous로, 그 외 실패나 연결 오류는 error로 변환해 돌려준다.
 *
 * @returns 로그인 상태 결과
 */
export async function fetchSession(): Promise<SessionResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/me/`, {
      credentials: "include",
      cache: "no-store",
    });

    if (response.status === 401) return { status: "anonymous" };
    if (!response.ok) return { status: "error" };

    const data = await response.json();
    if (data.is_guest) return { status: "guest", csrfToken: data.csrf_token };
    return { status: "authenticated", user: data.user, csrfToken: data.csrf_token };
  } catch {
    return { status: "error" };
  }
}

/**
 * 기능적 설명: 로그아웃을 요청하고 성공 여부를 알려준다.
 * 코드적 해석: 먼저 로그인 상태를 조회해 최신 CSRF 토큰을 얻는다. 이미 비로그인이거나 게스트면 바로 성공으로 처리하고, 조회에 실패하면 실패로 처리한다.
 * 그 외에는 X-CSRFToken 헤더에 토큰을 담아 로그아웃을 요청하며, 응답이 성공이거나 401(이미 로그아웃됨)이면 성공으로 본다.
 *
 * @returns 로그아웃 성공 여부
 */
export async function logout(): Promise<boolean> {
  const session = await fetchSession();
  if (session.status === "anonymous" || session.status === "guest") return true;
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
