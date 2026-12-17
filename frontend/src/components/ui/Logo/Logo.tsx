import { useTranslations } from "next-intl";
import styles from "./Logo.module.scss";

/**
 * 기능적 설명: 서비스 로고 이미지. 로고가 필요한 모든 화면에서 함께 사용한다.
 * 코드적 해석: public/images/logo.svg를 현재 언어의 대체 텍스트와 함께 그린다.
 * 배치(정렬, 여백, 표시 여부)는 화면마다 다르므로 사용하는 쪽에서 감싼 요소에 지정한다.
 */
export default function Logo() {
  const t = useTranslations("common");

  // 로고 파일은 public/images/logo.svg를 교체하면 바뀜. 정적 이미지라 next/image를 쓰지 않음
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={styles.logo} src="/images/logo.svg" alt={t("logoAlt")} />;
}
