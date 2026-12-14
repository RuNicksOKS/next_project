"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { SessionUser } from "@/api/session";
import { NICKNAME_MAX_LENGTH, NICKNAME_PATTERN, normalizeNickname } from "@/validation/nickname";
import { updateNickname, type NicknameError } from "../_services/nickname";
import styles from "../_styles/profile.module.scss";

type ProfileNicknameProps = {
  user: SessionUser;
  onUserChange: (user: SessionUser) => void;
};

/**
 * 기능적 설명: 프로필의 닉네임을 표시하고 편집할 수 있게 하는 컴포넌트.
 * 코드적 해석: 닉네임과 연필 버튼을 보여주고, 버튼을 누르면 모달 편집창을 연다.
 * 저장하면 입력값을 규칙에 맞는지 검사한 뒤 변경을 요청하고, 성공하면 갱신된 회원 정보를 상위에 전달한다.
 *
 * @param props.user 현재 로그인한 회원 정보
 * @param props.onUserChange 닉네임이 바뀌어 회원 정보가 갱신되었을 때 호출
 */
export default function ProfileNickname({ user, onUserChange }: ProfileNicknameProps) {
  const t = useTranslations("profile.nickname");
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(user.nickname);
  const [error, setError] = useState<NicknameError | null>(null);
  const [isPending, setIsPending] = useState(false);

  /**
   * 기능적 설명: 닉네임 편집을 시작한다.
   * 코드적 해석: 입력값을 현재 닉네임으로 되돌리고 이전 오류를 지운 뒤 편집창을 모달로 연다.
   */
  function handleOpen() {
    setValue(user.nickname);
    setError(null);
    dialogRef.current?.showModal();
  }

  /**
   * 기능적 설명: 저장 버튼과 Enter 입력으로 닉네임 변경을 처리한다.
   * 코드적 해석: 입력값을 정리해 현재 닉네임과 같으면 창만 닫고, 규칙에 맞지 않으면 요청 없이 형식 오류를 표시한다.
   * 그 외에는 변경을 요청해 결과가 비로그인이면 로그인 화면으로 이동, 성공이면 회원 정보를 갱신하고 창을 닫으며, 실패면 오류를 표시한다.
   *
   * @param event 폼 제출 이벤트
   */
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
