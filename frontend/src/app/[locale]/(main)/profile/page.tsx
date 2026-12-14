import ProfileView from "./_components/ProfileView";

/**
 * 기능적 설명: 본인의 개인계정(프로필) 페이지의 진입점.
 * 코드적 해석: 로그인 상태 확인과 화면 구성은 클라이언트 컴포넌트인 ProfileView에 맡기고 그대로 렌더링한다.
 */
export default function Page() {
  return <ProfileView />;
}
