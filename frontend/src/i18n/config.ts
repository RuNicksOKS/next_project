// 지원 언어 및 기본 언어 설정
export const locales = ["ko", "ja", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ko";
