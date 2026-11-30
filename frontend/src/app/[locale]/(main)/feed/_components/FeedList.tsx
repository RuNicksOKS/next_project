import { useTranslations } from "next-intl";
import styles from "../_styles/feed.module.scss";

export default function FeedList() {
  const t = useTranslations("feed");

  return <div className={styles.container}>{t("title")}</div>;
}
