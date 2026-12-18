"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import Logo from "@/components/ui/Logo/Logo";
import ManagePostsDialog from "./ManagePostsDialog";
import PostComposeDialog from "./PostComposeDialog";
import { useFeedPosts } from "../_hooks/useFeedPosts";
import FeedPostCard from "./FeedPostCard";
import styles from "../_styles/feed.module.scss";

type FeedTimelineProps = {
  // 게스트는 null
  myUserCode: string | null;
};

/**
 * 기능적 설명: 게시판 상단 영역(+ 메뉴 버튼, 가운데 로고)과 게시글 목록. 게시글 카드를 최신순으로 나열한다.
 * 코드적 해석: 상단 왼쪽의 + 버튼을 누르면 "새 글 작성"과 "내 게시글 관리" 메뉴가 열린다(바깥을 누르거나 Esc로 닫음).
 * 게스트에게는 + 버튼을 보여주지 않는다.
 * 새 글 작성은 작성 창을, 내 게시글 관리는 수정, 삭제 창을 연다. 작성, 수정, 삭제에 성공하면 게시판을 첫 페이지부터 다시 불러온다.
 * 게시글을 불러와 카드로 표시한다. 불러오는 중이 아닌데 게시글이 없으면 빈 상태 안내를,
 * 다음 페이지가 있으면 더 보기 버튼을, 실패했으면 다시 시도 버튼을 표시한다. 서버가 로그인 상태가 아니라고 응답하면 로그인 화면으로 이동한다.
 *
 * @param props.myUserCode 로그인한 회원의 유저코드 (게스트는 null)
 */
export default function FeedTimeline({ myUserCode }: FeedTimelineProps) {
  const t = useTranslations("feed");
  const router = useRouter();
  const { posts, hasNext, isLoading, hasError, isAnonymous, loadMore, reload } = useFeedPosts();
  const [isComposing, setIsComposing] = useState(false);
  const [isManaging, setIsManaging] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuAreaRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  // 세션이 만료된 경우 로그인 화면으로 보낸다.
  useEffect(() => {
    if (isAnonymous) router.replace("/");
  }, [isAnonymous, router]);

  // 메뉴가 열린 동안에만 문서의 누르기와 키 입력을 감시해, 바깥을 누르거나 Esc를 누르면 메뉴를 닫는다.
  // 메뉴가 닫히거나 화면이 사라지면 감시를 해제한다.
  useEffect(() => {
    if (!isMenuOpen) return;

    /**
     * 기능적 설명: 메뉴 바깥을 눌렀을 때 메뉴를 닫는다.
     * 코드적 해석: 누른 위치가 + 버튼과 메뉴 영역 밖이면 메뉴를 닫는다.
     *
     * @param event 포인터 누름 이벤트
     */
    function handlePointerDown(event: PointerEvent) {
      if (!menuAreaRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    /**
     * 기능적 설명: 키보드의 Esc로 메뉴를 닫는다.
     * 코드적 해석: 눌린 키가 Esc이면 메뉴를 닫고 키보드 사용자가 위치를 잃지 않도록 + 버튼으로 초점을 되돌린다.
     *
     * @param event 키 입력 이벤트
     */
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        addButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const isEmpty = !isLoading && !hasError && posts.length === 0;

  return (
    <>
      <header className={styles.header}>
        {myUserCode && (
          <div ref={menuAreaRef} className={styles.menuArea}>
            <button
              ref={addButtonRef}
              type="button"
              className={styles.addPost}
              onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
              aria-label={t("add")}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              title={t("add")}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
            {isMenuOpen && (
              <div className={styles.menu} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsComposing(true);
                  }}
                >
                  {t("menu.create")}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsManaging(true);
                  }}
                >
                  {t("menu.manage")}
                </button>
              </div>
            )}
          </div>
        )}
        <div className={styles.logo}>
          <Logo />
        </div>
      </header>
      <div className={styles.timeline}>
        {posts.map((post) => (
          <FeedPostCard key={post.id} post={post} myUserCode={myUserCode} />
        ))}
        {isEmpty && <p className={styles.status}>{t("empty")}</p>}
        {isLoading && <p className={styles.status} role="status">{t("loading")}</p>}
        {hasError && (
          <div className={styles.status} role="alert">
            <p>{t("loadError")}</p>
            <button type="button" className={styles.button} onClick={loadMore}>{t("retry")}</button>
          </div>
        )}
        {hasNext && !isLoading && !hasError && (
          <div className={styles.status}>
            <button type="button" className={styles.button} onClick={loadMore}>{t("loadMore")}</button>
          </div>
        )}
      </div>
      {isComposing && <PostComposeDialog onClose={() => setIsComposing(false)} onSaved={reload} />}
      {isManaging && myUserCode && <ManagePostsDialog myUserCode={myUserCode} onClose={() => setIsManaging(false)} onChanged={reload} />}
    </>
  );
}
