"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import PublicProfileHeader from "../../_components/PublicProfileHeader";
import ProfilePosts from "../../_components/ProfilePosts";
import { useProfileSummary } from "../../_hooks/useProfileSummary";
import { useUserPosts } from "../../../_hooks/useUserPosts";
import type { UserProfileSummary } from "../../_services/posts";
import styles from "../../_styles/profile.module.scss";

type PublicProfileViewProps = {
  userCode: string;
};

/**
 * 기능적 설명: 다른 회원의 프로필 화면. 로그인하지 않아도 볼 수 있고, 조회하는 사람에게 공개된 게시글만 보인다.
 * 코드적 해석: 유저코드로 프로필 요약과 게시글 목록을 불러온다. 본인 코드이면 본인 프로필 페이지로 이동한다.
 * 존재하지 않는 회원이면 안내 문구를, 조회에 실패하면 다시 시도 버튼을 보여주고, 성공하면 프로필 영역과 게시물 영역을 표시한다.
 * 팔로우 상태가 바뀌어도 팔로워 공개 글의 공개 여부가 달라지므로 게시글 목록과 요약을 다시 불러온다.
 *
 * @param props.userCode 조회할 회원의 유저코드
 */
export default function PublicProfileView({ userCode }: PublicProfileViewProps) {
  const t = useTranslations("profile");
  const router = useRouter();
  const { result, summary, reload: reloadSummary, setSummary } = useProfileSummary(userCode);
  const { posts, hasNext, isLoading, hasError, loadMore, reload: reloadPosts } = useUserPosts(userCode);
  const isMe = summary?.is_me === true;

  // 본인 프로필이면 편집할 수 있는 본인 프로필 페이지로 보낸다.
  useEffect(() => {
    if (isMe) router.replace("/profile");
  }, [isMe, router]);

  if (result?.status === "notFound") {
    return <p className={styles.status} role="alert">{t("notFound")}</p>;
  }

  if (result?.status === "error") {
    return (
      <div className={styles.status} role="alert">
        <p>{t("loadError")}</p>
        <button type="button" className={styles.retry} onClick={reloadSummary}>{t("retry")}</button>
      </div>
    );
  }

  if (!summary || isMe) {
    return <p className={styles.status} role="status">{t("loading")}</p>;
  }

  /**
   * 기능적 설명: 팔로우 상태가 바뀐 뒤 화면을 최신으로 맞춘다.
   * 코드적 해석: 버튼이 바로 바뀌도록 전달받은 요약을 먼저 반영한 뒤, 팔로우 여부로 공개 범위가 달라지는 글과
   * 게시물 수를 반영하기 위해 요약과 게시글 목록을 서버에서 다시 불러온다.
   *
   * @param next 팔로우 상태가 반영된 요약
   */
  function handleFollowChange(next: UserProfileSummary) {
    setSummary(next);
    reloadSummary();
    reloadPosts();
  }

  return (
    <main className={styles.content}>
      <PublicProfileHeader summary={summary} onSummaryChange={handleFollowChange} />
      <ProfilePosts
        posts={posts}
        hasNext={hasNext}
        isLoading={isLoading}
        hasError={hasError}
        onLoadMore={loadMore}
        emptyKey="emptyOther"
      />
    </main>
  );
}
