import { useTranslations } from "next-intl";
import styles from "../_styles/profile.module.scss";

// 코드적 해석: 게시물 탭 제목과 3열 격자를 표시. 게시물 데이터가 없어 격자 전체 너비에 빈 안내를 배치
// 기능적 설명: 개인계정 하단의 게시물 영역
export default function ProfilePosts() {
  const t = useTranslations("profile.posts");

  return (
    <section aria-labelledby="profile-posts-title">
      <h2 id="profile-posts-title" className={styles.tab}>
        <svg className={styles.tabIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" />
        </svg>
        {t("tab")}
      </h2>
      <div className={styles.grid}>
        <div className={styles.empty}>
          <svg className={styles.emptyIcon} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="32" cy="32" r="30" />
            <path d="M20 24h6l3-5h6l3 5h6v20H20z" />
            <circle cx="32" cy="33" r="6" />
          </svg>
          <p>{t("empty")}</p>
        </div>
      </div>
    </section>
  );
}
