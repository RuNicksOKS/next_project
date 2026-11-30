import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import styles from "../(login)/_styles/login.module.scss";

// 로그인 성공 안내를 보여주는 페이지
export default function Page() {
  const t = useTranslations("login");
  const tCommon = useTranslations("common");

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>{tCommon("logo")}</h1>
      <p className={styles.message}>{t("success.message")}</p>
      <nav className={styles.links}>
        <Link href="/">{t("success.back")}</Link>
      </nav>
    </div>
  );
}
