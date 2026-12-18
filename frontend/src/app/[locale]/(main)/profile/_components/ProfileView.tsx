"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { fetchSession, type SessionUser } from "@/api/session";
import LogoutButton from "./LogoutButton";
import OwnProfileContent from "./OwnProfileContent";
import styles from "../_styles/profile.module.scss";

/**
 * 기능적 설명: 로그인한 회원만 볼 수 있는 개인계정 화면.
 * 코드적 해석: 화면이 표시되면 로그인 상태를 조회한다. 비로그인이거나 게스트면 로그인 화면으로 이동하고, 조회에 실패하면 재시도 안내를 보여준다.
 * 회원 정보는 백엔드가 세션을 확인한 경우에만 내려오므로, 확인 전에는 로딩 문구만 표시하고 성공하면 로그아웃 버튼, 프로필과 게시물 영역(OwnProfileContent)을 보여준다.
 */
export default function ProfileView() {
  const t = useTranslations("profile");
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [hasError, setHasError] = useState(false);
  // 값이 바뀌면 로그인 상태를 다시 조회
  const [attempt, setAttempt] = useState(0);

  // 처음 표시될 때와 다시 시도할 때 회원 정보를 조회한다.
  // 응답이 오기 전에 화면을 벗어나면 isActive가 false가 되어 결과를 무시한다.
  useEffect(() => {
    let isActive = true;

    /**
     * 기능적 설명: 로그인 상태를 조회해 상태에 맞게 화면을 처리한다.
     * 코드적 해석: 세션을 조회한 뒤 결과에 따라 비로그인이거나 게스트면 로그인 화면으로 이동, 오류면 오류 표시, 그 외에는 회원 정보를 저장한다.
     */
    async function loadSession() {
      const session = await fetchSession();
      if (!isActive) return;

      if (session.status === "anonymous" || session.status === "guest") {
        router.replace("/");
      } else if (session.status === "error") {
        setHasError(true);
      } else {
        setUser(session.user);
      }
    }

    loadSession();

    return () => {
      isActive = false;
    };
  }, [router, attempt]);

  /**
   * 기능적 설명: 불러오기에 실패한 뒤 다시 시도한다.
   * 코드적 해석: 오류 표시를 지우고 attempt 값을 1 늘려, 이 값을 의존하는 조회 효과가 다시 실행되게 한다.
   */
  function handleRetry() {
    setHasError(false);
    setAttempt((current) => current + 1);
  }

  if (hasError) {
    return (
      <div className={styles.status} role="alert">
        <p>{t("loadError")}</p>
        <button type="button" className={styles.retry} onClick={handleRetry}>{t("retry")}</button>
      </div>
    );
  }

  if (!user) {
    return <p className={styles.status} role="status">{t("loading")}</p>;
  }

  return (
    <div>
      <LogoutButton />
      <main className={styles.content}>
        <OwnProfileContent user={user} onUserChange={setUser} />
      </main>
    </div>
  );
}
