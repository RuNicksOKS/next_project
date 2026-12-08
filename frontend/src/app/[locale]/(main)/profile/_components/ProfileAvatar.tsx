"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { SessionUser } from "@/services/session";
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

// 코드적 해석: 원형 버튼을 누르면 편집, 삭제 메뉴를 표시 (모바일은 화면 아래, 태블릿·PC는 사진 아래). 편집은 숨겨 둔 파일 입력을 열어 선택 즉시 업로드하고,
//   삭제는 확인창에서 한 번 더 확인한 뒤 요청. 사진이 없으면 사람 모양을 표시하고 삭제 항목은 숨김
//   요청 중에는 로딩 표시를 겹치며, 오류 문구는 상위 grid의 전체 너비를 쓰도록 사진 영역 밖에 둠
// 기능적 설명: 프로필 사진 표시, 변경, 삭제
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

  // 코드적 해석: 메뉴가 열린 동안에만 문서의 누르기와 키 입력을 감시해, 바깥을 누르거나 Esc를 누르면 닫음
  // 기능적 설명: 선택하지 않고 메뉴 닫기
  useEffect(() => {
    if (!isMenuOpen) return;

    // 코드적 해석: 누른 위치가 사진과 메뉴 영역 밖이면 메뉴를 닫음
    // 기능적 설명: 바깥 누르기 처리
    function handlePointerDown(event: PointerEvent) {
      if (!areaRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    // 코드적 해석: Esc 입력이면 메뉴를 닫고 사진 버튼으로 초점을 되돌림
    // 기능적 설명: 키보드로 메뉴 닫기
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

  // 코드적 해석: 요청 결과에 따라 회원 정보 갱신, 로그인 화면 이동, 오류 표시 중 하나를 수행
  // 기능적 설명: 사진 변경과 삭제의 공통 진행 상태 처리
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

  // 코드적 해석: 선택한 파일을 업로드하고, 같은 파일을 다시 선택해도 동작하도록 입력값을 비움
  // 기능적 설명: 파일 선택 처리
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      applyChange(() => uploadProfileImage(file));
    }
  }

  // 코드적 해석: 메뉴를 닫고 사진 버튼으로 초점을 되돌림
  // 기능적 설명: 어두운 배경을 눌러 선택 없이 메뉴 닫기
  function handleMenuClose() {
    setIsMenuOpen(false);
    avatarRef.current?.focus();
  }

  // 코드적 해석: 메뉴를 닫고 파일 선택창을 열기
  // 기능적 설명: 편집 선택 처리
  function handleEdit() {
    setIsMenuOpen(false);
    inputRef.current?.click();
  }

  // 코드적 해석: 확인창이 닫힐 때 초점이 돌아올 수 있도록 사진 버튼에 초점을 둔 뒤 모달로 열기
  // 기능적 설명: 삭제 선택 시 확인 요청
  function handleDeleteRequest() {
    setIsMenuOpen(false);
    avatarRef.current?.focus();
    dialogRef.current?.showModal();
  }

  // 코드적 해석: 확인창을 닫고 삭제 요청
  // 기능적 설명: 삭제 확정 처리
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
