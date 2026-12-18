import { requireSession } from "@/api/serverSession";
import ChatView from "./_components/ChatView";

/**
 * 기능적 설명: AI 채팅 페이지의 진입점.
 * 코드적 해석: 화면 구성은 클라이언트 컴포넌트인 ChatView에 맡기고 그대로 렌더링한다.
 * 회원과 게스트만 볼 수 있으므로 화면을 만들기 전에 서버에서 세션을 확인한다.
 *
 * @param props.params 주소에 담긴 언어 정보
 */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireSession(locale);

  return <ChatView />;
}
