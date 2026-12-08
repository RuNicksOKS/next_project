import MainNav from "../MainNav/MainNav";
import styles from "./styles/MainLayout.module.scss";

// 코드적 해석: 공통 메뉴와 페이지 내용을 함께 렌더링하고, 메뉴가 차지하는 영역은 CSS 여백으로 확보
// 기능적 설명: 로그인 후 화면의 공통 틀
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.container}>
      <MainNav />
      {children}
    </div>
  );
}
