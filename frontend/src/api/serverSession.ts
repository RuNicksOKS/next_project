// Next.js 서버에서 화면을 만들기 전에 로그인 상태를 확인
// 브라우저에서 호출하는 API는 session.ts를 사용

import { cookies } from "next/headers";
import { redirect } from "@/i18n/navigation";

// Django의 세션 쿠키 이름
const SESSION_COOKIE_NAME = "sessionid";

// 백엔드 응답이 늦을 때 화면 표시를 기다리게 하는 최대 시간
const SESSION_CHECK_TIMEOUT_MS = 10_000;

// 백엔드가 판단한 방문자: 회원 / 게스트 / 비로그인 / 확인하지 못함
type ServerSessionStatus = "member" | "guest" | "anonymous" | "unknown";

/**
 * 기능적 설명: 백엔드에 세션의 방문자 종류를 확인한다.
 * 코드적 해석: 세션 쿠키를 담아 내 정보 API를 캐시 없이 호출한다. 401이면 anonymous, 성공이면 응답에 따라 guest 또는 member를 돌려준다.
 * 그 외의 응답이나 연결 오류는 어느 쪽이라고 단정할 수 없으므로 unknown을 돌려준다.
 *
 * @param sessionId 브라우저가 보낸 세션 쿠키 값
 * @returns 방문자 종류
 * @throws 서버용 백엔드 주소(SERVER_API_URL)가 설정되지 않은 경우
 */
async function fetchServerSessionStatus(sessionId: string): Promise<ServerSessionStatus> {
  const apiUrl = process.env.SERVER_API_URL;
  if (!apiUrl) throw new Error("SERVER_API_URL environment variable is required");

  try {
    const response = await fetch(`${apiUrl}/test/me/`, {
      headers: { Cookie: `${SESSION_COOKIE_NAME}=${sessionId}` },
      cache: "no-store",
      signal: AbortSignal.timeout(SESSION_CHECK_TIMEOUT_MS),
    });

    if (response.status === 401) return "anonymous";
    if (!response.ok) return "unknown";

    const data = await response.json();
    return data.is_guest ? "guest" : "member";
  } catch (error) {
    console.error("Session check failed", error);
    return "unknown";
  }
}

/**
 * 기능적 설명: 요청을 보낸 방문자의 종류를 확인한다.
 * 코드적 해석: 요청의 세션 쿠키를 읽어, 쿠키가 없으면 anonymous를, 있으면 백엔드에 확인한 결과를 돌려준다.
 *
 * @returns 방문자 종류
 */
async function readSessionStatus(): Promise<ServerSessionStatus> {
  const sessionId = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!sessionId) return "anonymous";

  return fetchServerSessionStatus(sessionId);
}

/**
 * 기능적 설명: 회원과 게스트가 쓰는 페이지에서 비로그인 방문자를 로그인 화면으로 보낸다.
 * 코드적 해석: 방문자가 비로그인이면 현재 언어의 로그인 화면으로 이동시킨다.
 * 백엔드에 연결할 수 없으면 화면을 그대로 보여주고, 화면의 오류 처리에 맡긴다.
 *
 * @param locale 현재 페이지의 언어
 */
export async function requireSession(locale: string): Promise<void> {
  if ((await readSessionStatus()) === "anonymous") {
    redirect({ href: "/", locale });
  }
}

/**
 * 기능적 설명: 회원 전용 페이지에서 게스트와 비로그인 방문자를 로그인 화면으로 보낸다.
 * 코드적 해석: 방문자가 게스트이거나 비로그인이면 현재 언어의 로그인 화면으로 이동시킨다.
 * 백엔드에 연결할 수 없으면 화면을 그대로 보여주고, 화면의 오류 처리에 맡긴다.
 *
 * @param locale 현재 페이지의 언어
 */
export async function requireMemberSession(locale: string): Promise<void> {
  const status = await readSessionStatus();
  if (status === "guest" || status === "anonymous") {
    redirect({ href: "/", locale });
  }
}
