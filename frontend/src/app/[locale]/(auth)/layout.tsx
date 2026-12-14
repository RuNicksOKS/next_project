import AuthLayout from "@/components/layout/AuthLayout/AuthLayout";

/**
 * 기능적 설명: 로그인, 회원가입 등 인증 관련 페이지에 공통 인증 화면 틀을 적용한다.
 * 코드적 해석: 하위 페이지를 받아 AuthLayout 컴포넌트 안에 그대로 넣어 렌더링한다.
 *
 * @param props.children 인증 영역의 페이지
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
