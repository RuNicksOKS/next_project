"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { logout } from "@/services/session";
import styles from "../_styles/profile.module.scss";

// 코드적 해석: 로그아웃 요청 중에는 버튼을 비활성화하고, 실패하면 버튼 아래에 안내 문구 표시
// 기능적 설명: 개인계정 화면의 로그아웃 버튼
export default function LogoutButton() {
  const t = useTranslations("profile");
  const router = useRouter();
  const [hasError, setHasError] = useState(false);
  const [isPending, setIsPending] = useState(false);

  // 코드적 해석: 로그아웃에 성공하면 로그인 화면으로 교체 이동, 실패하면 안내 문구 표시
  // 기능적 설명: 로그아웃 버튼 처리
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
