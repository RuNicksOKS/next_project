import { notFound } from "next/navigation";
import PublicProfileView from "./_components/PublicProfileView";

// 유저코드 형식: 헷갈리는 문자(0, O, 1, l, I)를 뺀 영문자와 숫자 10자 (backend의 apps/auth/models.py와 같은 규칙)
const USER_CODE_PATTERN = /^[2-9A-HJ-NP-Za-km-z]{10}$/;

/**
 * 기능적 설명: 다른 회원의 프로필 페이지의 진입점.
 * 코드적 해석: 주소의 유저코드를 읽어 형식에 맞지 않으면 404 처리한다. 올바르면 화면 구성은 클라이언트 컴포넌트인 PublicProfileView에 맡긴다.
 * 닉네임은 중복될 수 있으므로 주소에는 회원 번호 대신 고유한 유저코드를 사용한다.
 */
export default async function Page({ params }: { params: Promise<{ userCode: string }> }) {
  const { userCode } = await params;
  if (!USER_CODE_PATTERN.test(userCode)) notFound();

  return <PublicProfileView userCode={userCode} />;
}
