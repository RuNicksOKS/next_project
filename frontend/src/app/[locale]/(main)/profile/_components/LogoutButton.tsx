"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { logout } from "@/api/session";
import styles from "../_styles/profile.module.scss";

/**
 * 기능적 설명: 개인계정 화면의 로그아웃 버튼.
 * 코드적 해석: 클릭하면 로그아웃을 요청하며, 요청 중에는 버튼을 비활성화한다.
 * 성공하면 로그인 화면으로 이동하고 실패하면 버튼 아래에 안내 문구를 표시한다.
 */
export default function LogoutButton() {
  const t = useTranslations("profile");
  const router = useRouter();
  const [hasError, setHasError] = useState(false);
  const [isPending, setIsPending] = useState(false);

  /**
   * 기능적 설명: 로그아웃 버튼 클릭을 처리한다.
   * 코드적 해석: 이전 오류를 지우고 요청 중 상태로 바꾼 뒤 로그아웃을 요청한다.
   * 성공하면 로그인 화면으로 교체 이동하고, 실패하면 오류 문구를 표시하며 요청 중 상태를 해제한다.
   */
  async function handleLogout() {
    setHasError(false);
    setIsPending(true);

    if (await logout()) {
      router.replace("/");
      return;
    }

    setHasError(true);
    setIsPending(false);
  }

  return (
    <div className={styles.topBar}>
      <button type="button" className={styles.logout} onClick={handleLogout} disabled={isPending}>
        <svg className={styles.logoutIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4" />
          <path d="M10 8l-4 4 4 4M6 12h10" />
        </svg>
        {t("logout")}
      </button>
      {hasError && <p className={styles.logoutError} role="alert">{t("logoutError")}</p>}
    </div>
  );
}
