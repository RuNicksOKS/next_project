// 요청별 언어 및 번역 파일 로딩
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { routing } from "./routing";

/**
 * 기능적 설명: 요청마다 사용할 언어를 정하고 해당 언어의 번역 파일을 불러온다.
 * 코드적 해석: URL의 locale 값을 읽어 지원하지 않는 언어면 404 처리한다. 지원하는 언어면 화면별 번역 파일 8개를 동시에 불러와
 * 화면 이름별(common, login, register 등)로 묶어 messages로 반환한다.
 * 새 화면의 번역 파일을 추가하면 이 목록에도 함께 등록해야 한다.
 *
 * @returns 현재 언어와 번역 문구 묶음
 */
export default getRequestConfig(async () => {
  const locale = await rootParams.locale();
  if (!hasLocale(routing.locales, locale)) notFound();

  const [common, login, register, forgotPassword, resetPassword, feed, profile, chat] = await Promise.all([
    import(`./locales/${locale}/common.json`),
    import(`./locales/${locale}/login.json`),
    import(`./locales/${locale}/register.json`),
    import(`./locales/${locale}/forgot-password.json`),
    import(`./locales/${locale}/reset-password.json`),
    import(`./locales/${locale}/feed.json`),
    import(`./locales/${locale}/profile.json`),
    import(`./locales/${locale}/chat.json`),
  ]);

  return {
    locale,
    messages: {
      common: common.default,
      login: login.default,
      register: register.default,
      forgotPassword: forgotPassword.default,
      resetPassword: resetPassword.default,
      feed: feed.default,
      profile: profile.default,
      chat: chat.default,
    },
  };
});
