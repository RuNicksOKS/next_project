"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useIsGuest } from "@/hooks/useIsGuest";
import { useRouter } from "@/i18n/navigation";
import { setFollowing, type UserProfileSummary } from "../_services/posts";
import styles from "../_styles/profile.module.scss";

type FollowButtonProps = {
  summary: UserProfileSummary;
  onSummaryChange: (summary: UserProfileSummary) => void;
};

/**
 * 기능적 설명: 다른 회원을 팔로우하거나 언팔로우하는 버튼.
 * 코드적 해석: 현재 팔로우 여부에 따라 "팔로우" 또는 "팔로잉" 문구를 보여주고, 누르면 반대 동작을 요청한다.
 * 요청 중에는 버튼을 막아 중복 요청을 방지한다. 비로그인이면 로그인 화면으로 이동하고, 성공이면 팔로우 여부와 팔로워 수를 갱신해 상위에 전달하며,
 * 실패하면 오류 문구를 표시한다. 본인 프로필이거나 게스트면(확인 중 포함) 아무것도 표시하지 않는다.
 *
 * @param props.summary 대상 회원의 프로필 요약
 * @param props.onSummaryChange 팔로우 상태가 바뀌어 요약이 갱신되었을 때 호출
 */
export default function FollowButton({ summary, onSummaryChange }: FollowButtonProps) {
  const t = useTranslations("profile.follow");
  const router = useRouter();
  const isGuest = useIsGuest();
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (summary.is_me || isGuest !== false) return null;

  /**
   * 기능적 설명: 버튼을 눌렀을 때 팔로우 상태를 바꾼다.
   * 코드적 해석: 현재와 반대 상태로 요청하고, 결과에 따라 로그인 화면 이동, 요약 갱신, 오류 표시 중 하나를 처리한다.
   */
  async function handleClick() {
    setHasError(false);
    setIsPending(true);

    const result = await setFollowing(summary.user.user_code, !summary.is_following);
    if (result.status === "anonymous") {
      router.replace("/");
      return;
    }

    if (result.status === "success") {
      onSummaryChange({ ...summary, is_following: result.isFollowing, follower_count: result.followerCount });
    } else {
      setHasError(true);
    }
    setIsPending(false);
  }

  return (
    <div className={styles.followArea}>
      <button
        type="button"
        className={summary.is_following ? styles.following : styles.follow}
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={summary.is_following}
      >
        {summary.is_following ? t("following") : t("follow")}
      </button>
      {hasError && <p className={styles.dialogError} role="alert">{t("error")}</p>}
    </div>
  );
}
