import styles from "./styles/MainLayout.module.scss";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <div className={styles.container}>{children}</div>;
}
