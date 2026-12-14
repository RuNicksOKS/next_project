"use client";

import { useEffect, useRef } from "react";
import { useFormatter, useTranslations } from "next-intl";
import type { Post } from "@/api/posts";
import ImageCarousel from "@/components/ui/ImageCarousel/ImageCarousel";
import styles from "../_styles/profile.module.scss";

type PostDetailDialogProps = {
  post: Post;
  onClose: () => void;
};

/**
 * 기능적 설명: 게시글 하나의 전체 내용(사진 모두, 글 전체, 공개 범위, 작성일)을 보여주는 모달 창.
 * 코드적 해석: 화면에 나타나면 모달로 열린다. 사진은 ImageCarousel로 한 장씩 드래그해 넘겨 보고, 글은 줄바꿈을 유지해 표시한다.
 * 작성 시각은 현재 언어의 날짜 형식으로 표시하고, 수정한 글이면 그 아래에 "수정됨"을 표시한다.
 * 닫히면 onClose를 호출해 부모가 이 컴포넌트를 화면에서 제거하게 한다.
 *
 * @param props.post 표시할 게시글
 * @param props.onClose 창이 닫혔을 때 호출
 */
export default function PostDetailDialog({ post, onClose }: PostDetailDialogProps) {
  const t = useTranslations("profile.detail");
  const format = useFormatter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // 화면에 나타나면 모달로 연다.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.confirm} ${styles.detailDialog}`}
      aria-label={t("title")}
      onClose={onClose}
    >
      {post.images.length > 0 && <ImageCarousel images={post.images} />}
      {post.content && <p className={styles.detailContent}>{post.content}</p>}
      <p className={styles.detailMeta}>
        {t(`visibility.${post.visibility}`)} · {format.dateTime(new Date(post.created_at), { dateStyle: "medium", timeStyle: "short" })}
        {post.edited_at && <span className={styles.detailEdited}>{t("edited")}</span>}
      </p>
      <div className={styles.confirmActions}>
        <button type="button" onClick={() => dialogRef.current?.close()} autoFocus>{t("close")}</button>
      </div>
    </dialog>
  );
}
