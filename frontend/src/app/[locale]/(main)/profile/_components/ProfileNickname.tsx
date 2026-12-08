"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { SessionUser } from "@/services/session";
import { NICKNAME_MAX_LENGTH, NICKNAME_PATTERN, normalizeNickname } from "@/utils/nickname";
import { updateNickname, type NicknameError } from "../_services/nickname";
import styles from "../_styles/profile.module.scss";

type ProfileNicknameProps = {
  user: SessionUser;
  onUserChange: (user: SessionUser) => void;
};

// 코드적 해석: 닉네임과 연필 버튼을 표시하고, 버튼을 누르면 모달 편집창을 열어 규칙 검사 후 저장
// 기능적 설명: 프로필의 닉네임 표시와 편집
export default function ProfileNickname({ user, onUserChange }: ProfileNicknameProps) {
  const t = useTranslations("profile.nickname");
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(user.nickname);
  const [error, setError] = useState<NicknameError | null>(null);
  const [isPending, setIsPending] = useState(false);

  // 코드적 해석: 입력값을 현재 닉네임으로 되돌리고 오류를 지운 뒤 모달로 열기
  // 기능적 설명: 편집 시작
  function handleOpen() {
    setValue(user.nickname);
    setError(null);
    dialogRef.current?.showModal();
  }

  // 코드적 해석: 앞뒤 공백을 제거한 값이 바뀐 것이 없으면 창만 닫고, 규칙에 맞지 않으면 요청 없이 안내.
  //   저장 결과에 따라 회원 정보 갱신, 로그인 화면 이동, 오류 표시 중 하나를 수행
  // 기능적 설명: 저장 버튼과 Enter 입력 처리
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nickname = normalizeNickname(value);
    if (nickname === user.nickname) {
      dialogRef.current?.close();
      return;
    }
    if (!NICKNAME_PATTERN.test(nickname)) {
      setError("format");
      return;
    }

    setError(null);
    setIsPending(true);
    const result = await updateNickname(nickname);

    if (result.status === "anonymous") {
      router.replace("/");
      return;
    }

    if (result.status === "success") {
      onUserChange(result.user);
      dialogRef.current?.close();
    } else {
      setError(result.error);
    }
    setIsPending(false);
  }

  return (
    <div className={styles.nicknameArea}>
      <h1 className={styles.nickname}>{user.nickname}</h1>
      <button type="button" className={styles.nicknameEdit} onClick={handleOpen} aria-label={t("edit")} title={t("edit")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3" />
        </svg>
      </button>
      <dialog
        ref={dialogRef}
        className={styles.confirm}
        aria-labelledby="nickname-dialog-title"
        // 저장 중에는 Esc로 닫혀 결과를 놓치지 않도록 함
        onCancel={(event) => {
          if (isPending) event.preventDefault();
        }}
      >
        <form onSubmit={handleSubmit} noValidate>
          <h2 id="nickname-dialog-title" className={styles.dialogTitle}>{t("edit")}</h2>
          <input
            className={styles.nicknameInput}
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={NICKNAME_MAX_LENGTH}
            aria-label={t("label")}
            aria-invalid={error === "format"}
            autoComplete="nickname"
          />
          {error && <p className={styles.dialogError} role="alert">{t(`errors.${error}`)}</p>}
          <div className={styles.confirmActions}>
            <button type="button" onClick={() => dialogRef.current?.close()} disabled={isPending}>{t("cancel")}</button>
            <button type="submit" className={styles.primary} disabled={isPending}>{t("save")}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
