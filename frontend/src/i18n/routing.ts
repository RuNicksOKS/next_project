// 언어별 라우팅 설정
import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./config";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // 기본 언어(ko)는 접두사 없이(/register), 그 외는 접두사 포함(/ja/register, /en/register)
  localePrefix: "as-needed",
});
