// Next.js 서버에서 화면을 만들기 전에 로그인 상태를 확인
// 브라우저에서 호출하는 API는 session.ts를 사용

import { cookies } from "next/headers";
import { redirect } from "@/i18n/navigation";

// Django의 세션 쿠키 이름
const SESSION_COOKIE_NAME = "sessionid";

// 백엔드 응답이 늦을 때 화면 표시를 기다리게 하는 최대 시간
const SESSION_CHECK_TIMEOUT_MS = 10_000;

/**
 * 기능적 설명: 백엔드가 세션을 거절하는지 확인한다.
 * 코드적 해석: 세션 쿠키를 담아 내 정보 API를 캐시 없이 호출하고, 401 응답이면 true를 돌려준다.
 * 그 외의 응답이나 연결 오류는 비로그인이라고 단정할 수 없으므로 false를 돌려준다.
 *
 * @param sessionId 브라우저가 보낸 세션 쿠키 값
 * @returns 백엔드가 비로그인으로 판단했는지 여부
 * @throws 서버용 백엔드 주소(SERVER_API_URL)가 설정되지 않은 경우
 */
async function isSessionRejected(sessionId: string): Promise<boolean> {
  const apiUrl = process.env.SERVER_API_URL;
  if (!apiUrl) throw new Error("SERVER_API_URL environment variable is required");

  try {
    const response = await fetch(`${apiUrl}/test/me/`, {
      headers: { Cookie: `${SESSION_COOKIE_NAME}=${sessionId}` },
      cache: "no-store",
      signal: AbortSignal.timeout(SESSION_CHECK_TIMEOUT_MS),
    });

    return response.status === 401;
  } catch (error) {
    console.error("Session check failed", error);
    return false;
  }
}

/**
 * 기능적 설명: 로그인이 필요한 페이지에서 비로그인 방문자를 로그인 화면으로 보낸다.
 * 코드적 해석: 요청의 세션 쿠키를 읽어, 쿠키가 없거나 백엔드가 거절하면 현재 언어의 로그인 화면으로 이동시킨다.
 * 백엔드에 연결할 수 없으면 화면을 그대로 보여주고, 화면의 오류 처리에 맡긴다.
 *
 * @param locale 현재 페이지의 언어
 */
export async function requireSession(locale: string): Promise<void> {
  const sessionId = (await cookies()).get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId || (await isSessionRejected(sessionId))) {
    redirect({ href: "/", locale });
  }
}
