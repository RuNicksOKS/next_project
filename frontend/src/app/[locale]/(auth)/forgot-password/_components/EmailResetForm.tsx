"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { requestResetLink, type SendLinkResult } from "../_services/passwordReset";
import { EMAIL_MAX_LENGTH, EMAIL_PATTERN } from "../../register/_utils/validation";
import styles from "../../register/_styles/register.module.scss";

// 코드적 해석: 형식이 맞는 이메일만 전송하고, 요청 결과에 따라 안내 또는 오류 문구를 표시
// 기능적 설명: 이메일 입력으로 비밀번호 재설정 링크를 요청하는 폼
export default function EmailResetForm() {
  const t = useTranslations("forgotPassword");
  const tCommon = useTranslations("common");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<SendLinkResult | null>(null);
  const [isSending, setIsSending] = useState(false);
  const trimmedEmail = email.trim();
  const isValid = trimmedEmail.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(trimmedEmail);

  // 코드적 해석: 입력값을 저장하고 이전 요청 결과를 제거
  // 기능적 설명: 주소를 고치면 지난 안내 문구를 숨김
  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    setResult(null);
  }

  // 코드적 해석: 기본 제출을 막고, 유효하며 전송 중이 아닐 때만 API 호출
  // 기능적 설명: 재설정 링크 전송 요청 (중복 제출 방지)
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
