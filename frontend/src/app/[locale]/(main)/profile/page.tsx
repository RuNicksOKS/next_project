import { requireSession } from "@/api/serverSession";
import ProfileView from "./_components/ProfileView";

/**
 * 기능적 설명: 본인의 개인계정(프로필) 페이지의 진입점.
 * 코드적 해석: 로그인 상태 확인과 화면 구성은 클라이언트 컴포넌트인 ProfileView에 맡기고 그대로 렌더링한다.
 * 로그인이 필요하므로 화면을 만들기 전에 서버에서 세션을 확인한다.
 *
 * @param props.params 주소에 담긴 언어 정보
 */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireSession(locale);

  return <ProfileView />;
}
