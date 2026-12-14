import type { Metadata } from "next";
import ResetPasswordForm from "./_components/ResetPasswordForm";

// 토큰이 담긴 주소가 다른 사이트로 전달되지 않도록 Referrer 전송을 차단
export const metadata: Metadata = {
  referrer: "no-referrer",
};

type Props = {
  searchParams: Promise<{ token?: string | string[] }>;
};

/**
 * 기능적 설명: 메일의 재설정 링크로 접속하는 새 비밀번호 설정 페이지.
 * 코드적 해석: 주소의 쿼리 값을 비동기로 읽어 token이 문자열 하나일 때만 폼에 전달하고, 없거나 여러 개면 빈 문자열을 전달한다.
 *
 * @param props.searchParams 주소의 쿼리 파라미터
 */
export default async function Page({ searchParams }: Props) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}
