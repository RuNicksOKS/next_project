import styles from "./styles/AuthLayout.module.scss";

/**
 * 기능적 설명: 로그인, 회원가입 등 인증 화면의 공통 틀. 가운데 카드 안에 각 화면 내용을 보여준다.
 * 코드적 해석: 장식용 비주얼 영역과 카드 영역을 나란히 렌더링하고, 전달받은 하위 화면은 카드 안에 넣는다.
 * 비주얼 영역은 CSS로 PC 너비에서만 보이며, 화면 낭독기에서는 읽지 않도록 숨긴다.
 *
 * @param props.children 카드 안에 표시할 인증 화면 내용
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className={styles.container}>
      {/* PC에서만 표시되는 비주얼 영역 */}
      <div className={styles.visual} aria-hidden="true">
        <svg className={styles.icon} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="32" cy="32" r="30" />
          <rect x="14" y="14" width="36" height="36" rx="11" />
          <circle cx="32" cy="32" r="9" />
        </svg>
      </div>
      <section className={styles.card}>{children}</section>
    </main>
  );
}
