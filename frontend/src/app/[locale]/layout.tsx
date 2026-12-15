import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import "@/styles/globals.scss";

type Props = Readonly<{
  children: React.ReactNode;
}>;

/**
 * 기능적 설명: 빌드 시 미리 생성할 언어별 경로 목록을 Next.js에 알려준다.
 * 코드적 해석: 라우팅 설정에 등록된 locale 배열을 순회하며 { locale } 객체 목록으로 변환해 반환한다.
 *
 * @returns locale 파라미터 객체 배열
 */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/**
 * 기능적 설명: 현재 언어에 맞는 페이지 제목과 설명(메타데이터)을 만든다.
 * 코드적 해석: common 번역 묶음을 불러온 뒤 appName, appDescription 문구를 title, description에 담아 반환한다.
 *
 * @returns 페이지 메타데이터
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return { title: t("appName"), description: t("appDescription") };
}

/**
 * 기능적 설명: 모든 페이지를 감싸는 최상위 레이아웃으로, 문서 언어 지정과 다국어 번역 환경을 제공한다.
 * 코드적 해석: 현재 locale을 조회해 html의 lang 속성에 넣고, 하위 페이지를 NextIntlClientProvider로 감싸 클라이언트 컴포넌트에서도 번역을 쓸 수 있게 한다.
 * body에는 브라우저 확장 프로그램이 추가하는 속성 때문에 생기는 하이드레이션 경고를 막는 설정을 둔다.
 *
 * @param props.children 하위 레이아웃 또는 페이지
 */
export default async function RootLayout({ children }: Props) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      {/* 브라우저 확장 프로그램이 body에 붙이는 속성으로 생기는 하이드레이션 경고를 무시 (body 요소에만 적용) */}
      <body suppressHydrationWarning>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
