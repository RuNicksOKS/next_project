"use client";

import type { SessionUser } from "@/api/session";
import { useProfileSummary } from "../_hooks/useProfileSummary";
import { useUserPosts } from "../../_hooks/useUserPosts";
import ProfileHeader from "./ProfileHeader";
import ProfilePosts from "./ProfilePosts";

type OwnProfileContentProps = {
  user: SessionUser;
  onUserChange: (user: SessionUser) => void;
};

/**
 * 기능적 설명: 로그인한 회원 본인의 프로필 본문(프로필 영역, 내 게시글 목록).
 * 코드적 해석: 본인 번호로 프로필 요약과 게시글 목록을 불러온다. 본인의 글은 공개 범위와 관계없이 모두 보인다.
 * 게시글의 작성, 수정, 삭제는 게시판에서 한다.
 *
 * @param props.user 현재 로그인한 회원 정보
 * @param props.onUserChange 회원 정보가 바뀌었을 때 호출
 */
export default function OwnProfileContent({ user, onUserChange }: OwnProfileContentProps) {
  const { summary } = useProfileSummary(user.user_code);
  const { posts, hasNext, isLoading, hasError, loadMore } = useUserPosts(user.user_code);

  return (
    <>
      <ProfileHeader
        user={user}
        stats={{
          posts: summary?.post_count ?? 0,
          followers: summary?.follower_count ?? 0,
          following: summary?.following_count ?? 0,
        }}
        onUserChange={onUserChange}
      />
      <ProfilePosts
        posts={posts}
        hasNext={hasNext}
        isLoading={isLoading}
        hasError={hasError}
        onLoadMore={loadMore}
      />
    </>
  );
}
