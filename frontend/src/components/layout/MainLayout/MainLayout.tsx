import MainNav from "../MainNav/MainNav";
import styles from "./styles/MainLayout.module.scss";

/**
 * 기능적 설명: 로그인(게스트 포함) 후 화면(피드, 프로필 등)의 공통 틀.
 * 코드적 해석: 공통 메뉴(MainNav)와 하위 페이지 내용을 함께 렌더링한다. 메뉴가 차지하는 영역은 CSS 여백으로 확보해 내용이 가려지지 않게 한다.
 *
 * @param props.children 메뉴 옆에 표시할 페이지 내용
 */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.container}>
      <MainNav />
      {children}
    </div>
  );
}
