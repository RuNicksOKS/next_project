import styles from "./styles/AuthLayout.module.scss";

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
