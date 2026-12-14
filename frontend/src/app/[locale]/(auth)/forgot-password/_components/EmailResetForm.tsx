"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { requestResetLink, type SendLinkResult } from "../_services/passwordReset";
import { EMAIL_MAX_LENGTH, EMAIL_PATTERN } from "../../register/_utils/validation";
import styles from "../../_styles/auth-common.module.scss";

/**
 * 기능적 설명: 이메일을 입력해 비밀번호 재설정 링크를 요청하는 폼.
 * 코드적 해석: 입력한 이메일의 앞뒤 공백을 제거하고 길이와 형식을 검사해 버튼 활성 여부를 정한다.
 * 제출하면 링크 전송을 요청하고, 결과에 따라 안내 문구 또는 오류 문구를 표시한다.
 */
export default function EmailResetForm() {
  const t = useTranslations("forgotPassword");
  const tCommon = useTranslations("common");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<SendLinkResult | null>(null);
  const [isSending, setIsSending] = useState(false);
  const trimmedEmail = email.trim();
  const isValid = trimmedEmail.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(trimmedEmail);

  /**
   * 기능적 설명: 이메일 입력이 바뀌면 지난 안내 문구를 숨긴다.
   * 코드적 해석: 입력값을 상태에 저장하고 이전 요청 결과를 비운다.
   *
   * @param event 입력 변경 이벤트
   */
  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    setResult(null);
  }

  /**
   * 기능적 설명: 재설정 링크 전송을 요청한다. 전송 중에는 중복 제출을 막는다.
   * 코드적 해석: 기본 제출 동작을 막고, 이메일이 유효하며 전송 중이 아닐 때만 진행한다.
   * 전송 중 상태로 바꿔 API를 호출하고, 받은 결과를 저장한 뒤 전송 중 상태를 해제한다.
   *
   * @param event 폼 제출 이벤트
   */
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || isSending) return;

    setIsSending(true);
    setResult(null);
    setResult(await requestResetLink({ email: trimmedEmail }));
    setIsSending(false);
  }

  return (
    <form className={styles.form} method="post" onSubmit={handleSubmit} noValidate>
      <Input type="email" name="email" value={email} onChange={handleChange} maxLength={EMAIL_MAX_LENGTH} placeholder={tCommon("email")} aria-label={tCommon("email")} autoComplete="email" />
      {result === "success" && (
        <p className={styles.notice} role="status">{t("emailSent")}</p>
      )}
      {result && result !== "success" && (
        <p className={styles.error} role="alert">{t(`errors.${result}`)}</p>
      )}
      <Button type="submit" className={styles.submit} disabled={!isValid || isSending}>
        {isSending ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
