// 요청별 언어 및 번역 파일 로딩
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { routing } from "./routing";

export default getRequestConfig(async () => {
  const locale = await rootParams.locale();
  if (!hasLocale(routing.locales, locale)) notFound();

  const [common, login, register, forgotPassword, resetPassword, feed, profile] = await Promise.all([
    import(`./locales/${locale}/common.json`),
    import(`./locales/${locale}/login.json`),
    import(`./locales/${locale}/register.json`),
    import(`./locales/${locale}/forgot-password.json`),
    import(`./locales/${locale}/reset-password.json`),
    import(`./locales/${locale}/feed.json`),
    import(`./locales/${locale}/profile.json`),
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
    },
  };
});
