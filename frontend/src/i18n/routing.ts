// 언어별 라우팅 설정
import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./config";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // 모든 언어를 URL에 접두사로 표시(/ko/register, /ja/register, /en/register)
  localePrefix: "always",
});
