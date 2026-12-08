"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { fetchSession, type SessionUser } from "@/services/session";
import LogoutButton from "./LogoutButton";
import ProfileHeader from "./ProfileHeader";
import ProfilePosts from "./ProfilePosts";
import styles from "../_styles/profile.module.scss";

// 코드적 해석: 로그인 상태를 조회해 성공하면 로그아웃 버튼, 프로필, 게시물 영역을 표시. 비로그인은 로그인 화면으로 교체 이동
//   회원 정보는 백엔드가 세션을 확인한 경우에만 내려오며, 확인 전에는 안내 문구만 표시
// 기능적 설명: 로그인한 회원만 볼 수 있는 개인계정 화면
export default function ProfileView() {
  const t = useTranslations("profile");
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [hasError, setHasError] = useState(false);
  // 값이 바뀌면 로그인 상태를 다시 조회
  const [attempt, setAttempt] = useState(0);

  // 코드적 해석: 처음 표시될 때와 다시 시도할 때 조회. 응답 전에 화면을 벗어나면 결과를 무시
  // 기능적 설명: 개인계정 화면에 필요한 회원 정보 불러오기
  useEffect(() => {
    let isActive = true;

    // 코드적 해석: 조회 결과에 따라 로그인 화면 이동, 오류 표시, 회원 정보 저장 중 하나를 수행
    // 기능적 설명: 로그인 상태별 화면 처리
    async function loadSession() {
      const session = await fetchSession();
      if (!isActive) return;

      if (session.status === "anonymous") {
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

  // 코드적 해석: 오류 표시를 지우고 조회 횟수를 늘려 조회를 다시 실행
  // 기능적 설명: 불러오기 실패 후 다시 시도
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
        <ProfileHeader user={user} onUserChange={setUser} />
        <ProfilePosts />
      </main>
    </div>
  );
}
