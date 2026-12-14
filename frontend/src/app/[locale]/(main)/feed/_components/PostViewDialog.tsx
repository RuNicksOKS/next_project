"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { Post } from "@/api/posts";
import FeedPostCard from "./FeedPostCard";
import styles from "./PostViewDialog.module.scss";

type PostViewDialogProps = {
  post: Post;
  myUserCode: string;
  onClose: () => void;
};

/**
 * 기능적 설명: 게시글 하나를 게시판에 올라온 모양 그대로(작성자, 공개 범위, 작성 시각, 수정됨, 사진, 글) 보여주는 모달 창.
 * 코드적 해석: 화면에 나타나면 모달로 열리고, 게시판의 게시글 카드(FeedPostCard)를 그대로 표시한다.
 * 닫기 버튼이나 Esc로 닫히며, 닫히면 onClose를 호출해 부모가 이 컴포넌트를 화면에서 제거하게 한다.
 *
 * @param props.post 표시할 게시글
 * @param props.myUserCode 로그인한 회원의 유저코드 (카드의 작성자 링크를 정하는 데 사용)
 * @param props.onClose 창이 닫혔을 때 호출
 */
export default function PostViewDialog({ post, myUserCode, onClose }: PostViewDialogProps) {
  const t = useTranslations("feed.manage");
  const dialogRef = useRef<HTMLDialogElement>(null);

  // 화면에 나타나면 모달로 연다.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-label={t("viewTitle")} onClose={onClose}>
      <FeedPostCard post={post} myUserCode={myUserCode} />
      <div className={styles.footer}>
        <button type="button" onClick={() => dialogRef.current?.close()} autoFocus>{t("close")}</button>
      </div>
    </dialog>
  );
}
