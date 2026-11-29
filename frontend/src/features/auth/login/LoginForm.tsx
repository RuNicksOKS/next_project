import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import styles from "./styles/login.module.scss";

export default function LoginForm() {
  const t = useTranslations("login");
  const tCommon = useTranslations("common");

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>{tCommon("logo")}</h1>
      <form className={styles.form}>
        <Input type="text" placeholder={t("usernameOrEmail")} aria-label={t("usernameOrEmail")} autoComplete="username" />
        <Input type="password" placeholder={tCommon("password")} aria-label={tCommon("password")} autoComplete="current-password" />
        <Button type="submit" className={styles.submit}>{t("submit")}</Button>
      </form>
      <nav className={styles.links}>
        <Link href="/register">{t("register")}</Link>
        <span className={styles.pcOnly} aria-hidden="true">·</span>
        <Link href="/forgot-password" className={styles.pcOnly}>{t("forgotPassword")}</Link>
      </nav>
    </div>
  );
}
