import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * 기능적 설명: 모든 페이지 요청에서 사용할 언어를 결정한다.
 * 코드적 해석: 요청이 들어오면 URL의 언어 접두사(/ko, /ja, /en)를 먼저 확인하고, 없으면 브라우저 언어를 기준으로 알맞은 언어 주소로 이동시킨다.
 * 언어별 라우팅 설정(routing)을 그대로 따른다.
 */
export default createMiddleware(routing);

export const config = {
  // API, Next 내부 경로, 확장자가 있는 정적 파일은 제외
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
