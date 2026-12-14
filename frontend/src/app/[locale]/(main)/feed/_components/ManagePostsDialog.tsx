"use client";

import { useEffect, useRef, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import type { Post } from "@/api/posts";
import { useRouter } from "@/i18n/navigation";
import { useUserPosts } from "../../_hooks/useUserPosts";
import { deletePost, type PostFormError } from "../_services/postWrite";
import PostComposeDialog from "./PostComposeDialog";
import PostViewDialog from "./PostViewDialog";
import styles from "./ManagePostsDialog.module.scss";

type ManagePostsDialogProps = {
  myUserCode: string;
  onClose: () => void;
  // 게시글이 수정되거나 삭제되었을 때 호출 (게시판을 다시 불러오는 데 사용)
  onChanged: () => void;
};

/**
 * 기능적 설명: 내가 쓴 게시글을 한 곳에 모아 보여주고 수정, 삭제할 수 있는 모달 창.
 * 코드적 해석: 화면에 나타나면 모달로 열리고 내 게시글(공개 범위와 관계없이 전부)을 최신순으로 불러온다.
 * 게시글마다 사진 한 장 또는 글 일부, 공개 범위, 작성 시각, 수정 여부와 "수정", "삭제" 버튼을 보여준다.
 * 글 요약 부분을 누르면 게시판에 올라온 모양 그대로 보여주는 보기 창을 연다.
 * 수정은 작성 창을 수정 모드로 열고, 삭제는 확인창에서 한 번 더 확인한 뒤 요청한다. 비로그인이면 로그인 화면으로 이동한다.
 * 수정이나 삭제에 성공하면 이 목록과 게시판을 다시 불러온다. 삭제 요청 중에는 버튼을 막고, 실패하면 오류 문구를 표시한다.
 * 불러오기에 실패했거나 더 불러올 글이 있으면 다시 시도와 더 보기 버튼을 보여준다.
 *
 * @param props.myUserCode 로그인한 회원의 유저코드
 * @param props.onClose 창이 닫혔을 때 호출 (부모가 이 컴포넌트를 화면에서 제거)
 * @param props.onChanged 게시글이 수정되거나 삭제되었을 때 호출
 */
export default function ManagePostsDialog({ myUserCode, onClose, onChanged }: ManagePostsDialogProps) {
  const t = useTranslations("feed.manage");
  const tError = useTranslations("feed.compose.errors");
  const tVisibility = useTranslations("feed.visibility");
  const tFeed = useTranslations("feed");
  const format = useFormatter();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLDialogElement>(null);
  const { posts, hasNext, isLoading, hasError, loadMore, reload } = useUserPosts(myUserCode);
  const [viewingPost, setViewingPost] = useState<Post | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);
  const [deleteError, setDeleteError] = useState<PostFormError | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 화면에 나타나면 모달로 연다.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  /**
   * 기능적 설명: 수정이나 삭제가 끝난 뒤 목록과 게시판을 최신으로 맞춘다.
   * 코드적 해석: 이 창의 목록을 다시 불러오고, 부모에게 알려 게시판도 다시 불러오게 한다.
   */
  function handleChanged() {
    reload();
    onChanged();
  }

  /**
   * 기능적 설명: 삭제 버튼을 눌렀을 때 삭제 여부를 한 번 더 확인받는다.
   * 코드적 해석: 삭제할 글과 이전 오류를 기록하고 확인창을 모달로 연다.
   *
   * @param post 삭제할 게시글
   */
  function handleDeleteRequest(post: Post) {
    setDeletingPost(post);
    setDeleteError(null);
    confirmRef.current?.showModal();
  }

  /**
   * 기능적 설명: 확인창에서 삭제를 확정했을 때 게시글을 삭제한다.
   * 코드적 해석: 확인창을 닫고 삭제를 요청한다. 비로그인이면 로그인 화면으로 이동하고,
   * 성공이면 목록과 게시판을 다시 불러오며, 실패면 오류를 표시한다.
   */
  async function handleDeleteConfirm() {
    if (!deletingPost) return;

    confirmRef.current?.close();
    setIsDeleting(true);

    const result = await deletePost(deletingPost.id);
    if (result.status === "anonymous") {
      router.replace("/");
      return;
    }

    if (result.status === "success") {
      handleChanged();
    } else {
      setDeleteError(result.error);
    }
    setDeletingPost(null);
    setIsDeleting(false);
  }

  const isEmpty = !isLoading && !hasError && posts.length === 0;

  return (
    <>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="manage-posts-title"
        onClose={onClose}
        // 삭제 요청 중에는 Esc로 닫혀 결과를 놓치지 않도록 함
        onCancel={(event) => {
          if (isDeleting) event.preventDefault();
        }}
      >
        <h2 id="manage-posts-title" className={styles.title}>{t("title")}</h2>
        {deleteError && <p className={styles.error} role="alert">{tError(deleteError)}</p>}
        <ul className={styles.list}>
          {posts.map((post) => (
            <li key={post.id} className={styles.item}>
              <button type="button" className={styles.open} onClick={() => setViewingPost(post)} aria-haspopup="dialog">
                <span className={styles.thumb}>
                  {post.images.length > 0 ? (
                    // 서버가 이미 WebP로 변환했고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.images[0].url} alt="" />
                  ) : null}
                </span>
                <span className={styles.summary}>
                  <span className={styles.text}>{post.content || t("photoOnly")}</span>
                  <span className={styles.meta}>
                    {tVisibility(post.visibility)} · {format.dateTime(new Date(post.created_at), { dateStyle: "medium", timeStyle: "short" })}
                    {post.edited_at && <span className={styles.edited}>{tFeed("edited")}</span>}
                  </span>
                </span>
              </button>
              <span className={styles.actions}>
                <button type="button" onClick={() => setEditingPost(post)} disabled={isDeleting}>{t("edit")}</button>
                <button type="button" className={styles.danger} onClick={() => handleDeleteRequest(post)} disabled={isDeleting}>
                  {t("delete")}
                </button>
              </span>
            </li>
          ))}
        </ul>
        {isEmpty && <p className={styles.status}>{t("empty")}</p>}
        {isLoading && <p className={styles.status} role="status">{t("loading")}</p>}
        {hasError && (
          <div className={styles.status} role="alert">
            <p>{t("loadError")}</p>
            <button type="button" className={styles.more} onClick={loadMore}>{t("retry")}</button>
          </div>
        )}
        {hasNext && !isLoading && !hasError && (
          <div className={styles.status}>
            <button type="button" className={styles.more} onClick={loadMore}>{t("loadMore")}</button>
          </div>
        )}
        <div className={styles.footer}>
          <button type="button" onClick={() => dialogRef.current?.close()} disabled={isDeleting} autoFocus>{t("close")}</button>
        </div>
      </dialog>
      <dialog ref={confirmRef} className={styles.confirm} aria-labelledby="delete-post-title" onClose={() => setDeletingPost(null)}>
        <p id="delete-post-title">{t("confirmDelete")}</p>
        <div className={styles.confirmActions}>
          <button type="button" onClick={() => confirmRef.current?.close()} autoFocus>{t("cancel")}</button>
          <button type="button" className={styles.danger} onClick={handleDeleteConfirm}>{t("delete")}</button>
        </div>
      </dialog>
      {viewingPost && <PostViewDialog post={viewingPost} myUserCode={myUserCode} onClose={() => setViewingPost(null)} />}
      {editingPost && (
        <PostComposeDialog post={editingPost} onClose={() => setEditingPost(null)} onSaved={handleChanged} />
      )}
    </>
  );
}
