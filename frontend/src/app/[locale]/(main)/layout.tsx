import MainLayout from "@/components/layout/MainLayout/MainLayout";

/**
 * 기능적 설명: 피드, 프로필 등 로그인하거나 게스트로 들어온 뒤 사용하는 페이지에 공통 메인 화면 틀을 적용한다.
 * 코드적 해석: 하위 페이지를 받아 MainLayout 컴포넌트 안에 그대로 넣어 렌더링한다.
 *
 * @param props.children 메인 영역의 페이지
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <MainLayout>{children}</MainLayout>;
}
