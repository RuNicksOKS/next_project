import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import styles from "../_styles/forgot-password.module.scss";

export default function ForgotPasswordForm() {
  const t = useTranslations("forgotPassword");
  const tCommon = useTranslations("common");

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>{tCommon("logo")}</h1>
      <form className={styles.form}>
        <Input type="email" placeholder={tCommon("email")} aria-label={tCommon("email")} autoComplete="email" />
        <Button type="submit" className={styles.submit}>{t("submit")}</Button>
      </form>
      <nav className={styles.links}>
        <Link href="/">{t("login")}</Link>
      </nav>
    </div>
  );
}
