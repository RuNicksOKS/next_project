// 요청별 언어 및 번역 파일 로딩
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  const [common, login, register, forgotPassword, feed] = await Promise.all([
    import(`./locales/${locale}/common.json`),
    import(`./locales/${locale}/login.json`),
    import(`./locales/${locale}/register.json`),
    import(`./locales/${locale}/forgot-password.json`),
    import(`./locales/${locale}/feed.json`),
  ]);

  return {
    locale,
    messages: {
      common: common.default,
      login: login.default,
      register: register.default,
      forgotPassword: forgotPassword.default,
      feed: feed.default,
    },
  };
});
