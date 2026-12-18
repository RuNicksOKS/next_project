"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { fetchSession } from "@/api/session";
import { useRouter } from "@/i18n/navigation";
import FeedTimeline from "./FeedTimeline";
import styles from "../_styles/feed.module.scss";

/**
 * 기능적 설명: 회원과 게스트가 볼 수 있는 게시판 화면.
 * 코드적 해석: 화면이 표시되면 로그인 상태를 조회한다. 비로그인이면 로그인 화면으로 이동하고, 조회에 실패하면 재시도 안내를 보여준다.
 * 회원이나 게스트임을 확인하면 본인 유저코드(본인 글을 본인 프로필로 연결하는 데 사용, 게스트는 없음)와 함께 상단 영역과 게시글 목록을 표시한다.
 */
export default function FeedList() {
  const t = useTranslations("feed");
  const router = useRouter();
  // 확인 전에는 null. 게스트는 유저코드가 없다.
  const [viewer, setViewer] = useState<{ userCode: string | null } | null>(null);
  const [hasError, setHasError] = useState(false);
  // 값이 바뀌면 로그인 상태를 다시 조회
  const [attempt, setAttempt] = useState(0);

  // 처음 표시될 때와 다시 시도할 때 로그인 상태를 조회한다.
  // 응답이 오기 전에 화면을 벗어나면 isActive가 false가 되어 결과를 무시한다.
  useEffect(() => {
    let isActive = true;

    /**
     * 기능적 설명: 로그인 상태를 조회해 상태에 맞게 화면을 처리한다.
     * 코드적 해석: 세션을 조회한 뒤 비로그인이면 로그인 화면으로 이동, 오류면 오류 표시, 그 외에는 방문자(게스트는 유저코드 없음)를 저장한다.
     */
    async function loadSession() {
      const session = await fetchSession();
      if (!isActive) return;

      if (session.status === "anonymous") {
        router.replace("/");
      } else if (session.status === "error") {
        setHasError(true);
      } else if (session.status === "guest") {
        setViewer({ userCode: null });
      } else {
        setViewer({ userCode: session.user.user_code });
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
        <button type="button" className={styles.button} onClick={handleRetry}>{t("retry")}</button>
      </div>
    );
  }

  if (!viewer) {
    return <p className={styles.status} role="status">{t("loading")}</p>;
  }

  return (
    <main className={styles.container}>
      <FeedTimeline myUserCode={viewer.userCode} />
    </main>
  );
}
