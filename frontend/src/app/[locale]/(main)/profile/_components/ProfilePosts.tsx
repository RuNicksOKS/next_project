"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Post } from "@/api/posts";
import PostDetailDialog from "./PostDetailDialog";
import styles from "../_styles/profile.module.scss";

type ProfilePostsProps = {
  posts: Post[];
  hasNext: boolean;
  isLoading: boolean;
  hasError: boolean;
  onLoadMore: () => void;
  // 게시글이 없을 때 보여줄 안내 문구를 고르는 번역 키
  emptyKey?: "empty" | "emptyOther";
};

/**
 * 기능적 설명: 프로필 하단의 게시물 영역(탭 제목, 3열 격자, 더 보기).
 * 코드적 해석: 게시글마다 정사각형 칸을 만들어 첫 번째 사진을 보여준다(여러 장이면 표시 추가). 사진이 없는 글은 글 일부를 보여준다.
 * 칸을 누르면 게시글 상세 창을 연다. 불러오는 중이 아닌데 게시글이 없으면 빈 상태 안내를, 다음 페이지가 있으면 더 보기 버튼을,
 * 불러오기에 실패했으면 다시 시도 버튼을 표시한다. 게시글의 작성, 수정, 삭제는 게시판에서 한다.
 *
 * @param props.posts 표시할 게시글 목록
 * @param props.hasNext 더 불러올 게시글이 있는지 여부
 * @param props.isLoading 게시글을 불러오는 중인지 여부
 * @param props.hasError 마지막 불러오기가 실패했는지 여부
 * @param props.onLoadMore 더 보기나 다시 시도를 눌렀을 때 호출
 * @param props.emptyKey 게시글이 없을 때 쓸 안내 문구의 번역 키
 */
export default function ProfilePosts({ posts, hasNext, isLoading, hasError, onLoadMore, emptyKey = "empty" }: ProfilePostsProps) {
  const t = useTranslations("profile.posts");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const isEmpty = !isLoading && !hasError && posts.length === 0;

  return (
    <section aria-labelledby="profile-posts-title">
      <h2 id="profile-posts-title" className={styles.tab}>
        <svg className={styles.tabIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" />
        </svg>
        {t("tab")}
      </h2>
      <div className={styles.grid}>
        {posts.map((post) => (
          <button
            key={post.id}
            type="button"
            className={styles.postTile}
            onClick={() => setSelectedPost(post)}
            aria-label={t("open")}
          >
            {post.images.length > 0 ? (
              // 서버가 이미 WebP로 변환했고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.images[0].url} alt="" />
            ) : (
              <span className={styles.postTileText}>{post.content}</span>
            )}
            {post.images.length > 1 && (
              <span className={styles.postTileBadge}>{t("imageCount", { count: post.images.length })}</span>
            )}
          </button>
        ))}
        {isEmpty && (
          <div className={styles.empty}>
            <svg className={styles.emptyIcon} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="32" cy="32" r="30" />
              <path d="M20 24h6l3-5h6l3 5h6v20H20z" />
              <circle cx="32" cy="33" r="6" />
            </svg>
            <p>{t(emptyKey)}</p>
          </div>
        )}
      </div>
      {isLoading && <p className={styles.postsStatus} role="status">{t("loading")}</p>}
      {hasError && (
        <div className={styles.postsStatus} role="alert">
          <p>{t("loadError")}</p>
          <button type="button" className={styles.retry} onClick={onLoadMore}>{t("retry")}</button>
        </div>
      )}
      {hasNext && !isLoading && !hasError && (
        <div className={styles.postsStatus}>
          <button type="button" className={styles.retry} onClick={onLoadMore}>{t("loadMore")}</button>
        </div>
      )}
      {selectedPost && <PostDetailDialog post={selectedPost} onClose={() => setSelectedPost(null)} />}
    </section>
  );
}
