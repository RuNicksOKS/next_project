"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { SessionUser } from "@/api/session";
import {
  deleteProfileImage,
  uploadProfileImage,
  type ProfileImageError,
  type ProfileImageResult,
} from "../_services/profileImage";
import styles from "../_styles/profile.module.scss";

type ProfileAvatarProps = {
  user: SessionUser;
  onUserChange: (user: SessionUser) => void;
};

/**
 * 기능적 설명: 프로필 사진을 표시하고 변경, 삭제할 수 있게 하는 컴포넌트.
 * 코드적 해석: 원형 사진 버튼을 누르면 편집, 삭제 메뉴가 열린다(모바일은 화면 아래, 태블릿과 PC는 사진 아래).
 * 편집은 숨겨 둔 파일 입력을 열어 파일을 고르는 즉시 업로드하고, 삭제는 확인창에서 한 번 더 확인한 뒤 요청한다.
 * 사진이 없으면 사람 모양을 보여주고 삭제 항목은 숨긴다. 요청 중에는 로딩 표시를 겹치고,
 * 오류 문구는 상위 grid의 전체 너비를 쓰도록 사진 영역 밖에 둔다.
 *
 * @param props.user 현재 로그인한 회원 정보
 * @param props.onUserChange 사진이 바뀌어 회원 정보가 갱신되었을 때 호출
 */
export default function ProfileAvatar({ user, onUserChange }: ProfileAvatarProps) {
  const t = useTranslations("profile.photo");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [error, setError] = useState<ProfileImageError | null>(null);
  const [isPending, setIsPending] = useState(false);

  // 메뉴가 열린 동안에만 문서의 누르기와 키 입력을 감시해, 바깥을 누르거나 Esc를 누르면 메뉴를 닫는다.
  // 메뉴가 닫히거나 화면이 사라지면 감시를 해제한다.
  useEffect(() => {
    if (!isMenuOpen) return;

    /**
     * 기능적 설명: 메뉴 바깥을 눌렀을 때 메뉴를 닫는다.
     * 코드적 해석: 누른 위치가 사진과 메뉴 영역 밖이면 메뉴를 닫는다.
     *
     * @param event 포인터 누름 이벤트
     */
    function handlePointerDown(event: PointerEvent) {
      if (!areaRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    /**
     * 기능적 설명: 키보드의 Esc로 메뉴를 닫는다.
     * 코드적 해석: 눌린 키가 Esc이면 메뉴를 닫고 키보드 사용자가 위치를 잃지 않도록 사진 버튼으로 초점을 되돌린다.
     *
     * @param event 키 입력 이벤트
     */
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        avatarRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  /**
   * 기능적 설명: 사진 변경과 삭제가 함께 쓰는 진행 상태 처리 함수.
   * 코드적 해석: 오류를 지우고 요청 중 상태로 바꾼 뒤 전달받은 요청을 실행한다.
   * 결과가 비로그인이면 로그인 화면으로 이동하고, 성공이면 회원 정보를 갱신하며, 실패면 오류를 표시한다.
   *
   * @param request 실행할 사진 변경 또는 삭제 요청
   */
  async function applyChange(request: () => Promise<ProfileImageResult>) {
    setError(null);
    setIsPending(true);

    const result = await request();
    if (result.status === "anonymous") {
      router.replace("/");
      return;
    }

    if (result.status === "success") {
      onUserChange(result.user);
    } else {
      setError(result.error);
    }
    setIsPending(false);
  }

  /**
   * 기능적 설명: 사진 파일을 고르면 바로 업로드한다.
   * 코드적 해석: 선택한 첫 번째 파일을 꺼내고, 같은 파일을 다시 선택해도 변경 이벤트가 발생하도록 입력값을 비운다.
   * 파일이 있으면 업로드 요청을 실행한다.
   *
   * @param event 파일 입력 변경 이벤트
   */
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      applyChange(() => uploadProfileImage(file));
    }
  }

  /**
   * 기능적 설명: 어두운 배경을 눌러 선택 없이 메뉴를 닫는다.
   * 코드적 해석: 메뉴를 닫고 사진 버튼으로 초점을 되돌린다.
   */
  function handleMenuClose() {
    setIsMenuOpen(false);
    avatarRef.current?.focus();
  }

  /**
   * 기능적 설명: 메뉴에서 편집을 선택했을 때 사진 파일을 고르게 한다.
   * 코드적 해석: 메뉴를 닫고 숨겨 둔 파일 입력을 클릭해 파일 선택창을 연다.
   */
  function handleEdit() {
    setIsMenuOpen(false);
    inputRef.current?.click();
  }

  /**
   * 기능적 설명: 메뉴에서 삭제를 선택했을 때 삭제 여부를 한 번 더 확인받는다.
   * 코드적 해석: 메뉴를 닫고, 확인창이 닫힐 때 초점이 돌아올 수 있도록 사진 버튼에 초점을 둔 뒤 확인창을 모달로 연다.
   */
  function handleDeleteRequest() {
    setIsMenuOpen(false);
    avatarRef.current?.focus();
    dialogRef.current?.showModal();
  }

  /**
   * 기능적 설명: 확인창에서 삭제를 확정했을 때 사진을 삭제한다.
   * 코드적 해석: 확인창을 닫고 삭제 요청을 공통 진행 상태 처리 함수로 실행한다.
   */
  function handleDeleteConfirm() {
    dialogRef.current?.close();
    applyChange(deleteProfileImage);
  }

  return (
    <>
      <div ref={areaRef} className={styles.avatarArea}>
        <button
          ref={avatarRef}
          type="button"
          className={styles.avatar}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          disabled={isPending}
          aria-label={t("change")}
          aria-expanded={isMenuOpen}
          title={t("change")}
        >
          {user.profile_image_url ? (
            // 서버가 이미 512px WebP로 변환하고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.avatarImage} src={user.profile_image_url} alt="" />
          ) : (
            <svg className={styles.avatarPlaceholder} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="9" r="5" />
              <path d="M2 24c0-5.5 4.5-8.5 10-8.5s10 3 10 8.5z" />
            </svg>
          )}
        </button>
        <span className={styles.avatarBadge} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
        </span>
        {isPending && (
          <span className={styles.avatarLoading} role="status" aria-label={t("processing")} />
        )}
        {isMenuOpen && (
          <>
            <div className={styles.avatarBackdrop} onClick={handleMenuClose} aria-hidden="true" />
            <div className={styles.avatarMenu}>
              <button type="button" onClick={handleEdit}>{t("edit")}</button>
              {user.profile_image_url && (
                <button type="button" className={styles.danger} onClick={handleDeleteRequest}>{t("delete")}</button>
              )}
            </div>
          </>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} hidden />
      <dialog ref={dialogRef} className={styles.confirm} aria-labelledby="delete-photo-title">
        <p id="delete-photo-title">{t("confirmDelete")}</p>
        <div className={styles.confirmActions}>
          <button type="button" onClick={() => dialogRef.current?.close()} autoFocus>{t("cancel")}</button>
          <button type="button" className={styles.danger} onClick={handleDeleteConfirm}>{t("delete")}</button>
        </div>
      </dialog>
      {error && <p className={styles.avatarError} role="alert">{t(`errors.${error}`)}</p>}
    </>
  );
}
