"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { resetPassword, type ResetPasswordResult } from "../_services/resetPassword";
import { PASSWORD_MAX_LENGTH, PASSWORD_PATTERN } from "../../register/_utils/validation";
import styles from "../../register/_styles/register.module.scss";

type Props = {
  token: string;
};

// 코드적 해석: 규칙에 맞고 확인값이 일치할 때만 전송하며, 토큰이 없거나 사용할 수 없으면 입력 폼 대신 재요청 안내를 표시
// 기능적 설명: 재설정 링크로 들어온 사용자가 새 비밀번호를 설정하는 화면
export default function ResetPasswordForm({ token }: Props) {
  const t = useTranslations("resetPassword");
  const tCommon = useTranslations("common");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [result, setResult] = useState<ResetPasswordResult | null>(null);
  const [isSending, setIsSending] = useState(false);
  const isPasswordValid = PASSWORD_PATTERN.test(password);
  const isMatched = confirmPassword === password;
  const canSubmit = isPasswordValid && isMatched && !isSending;
  const isLinkUnusable = !token || result === "invalidToken" || result === "expired";

  // 코드적 해석: 기본 제출을 막고 제출 가능할 때만 API를 호출해 결과 저장
  // 기능적 설명: 새 비밀번호 변경 요청 (중복 제출 방지)
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setIsSending(true);
    setResult(null);
    setResult(await resetPassword(token, password, confirmPassword));
    setIsSending(false);
  }

  // 코드적 해석: 완료, 사용할 수 없는 링크, 입력 가능 상태 순으로 분기해 본문을 반환
  // 기능적 설명: 현재 진행 상태에 맞는 화면 내용 표시
  function renderContent() {
    if (result === "success") {
      return <p className={styles.notice} role="status">{t("completed")}</p>;
    }

    if (isLinkUnusable) {
      return (
        <>
          <p className={styles.notice} role="alert">
            {t(result === "expired" ? "errors.expired" : "errors.invalidToken")}
          </p>
          <nav className={styles.links}>
            <Link href="/forgot-password">{t("requestAgain")}</Link>
          </nav>
        </>
      );
    }

    return (
      <form className={styles.form} method="post" onSubmit={handleSubmit} noValidate>
        <Input type="password" name="password" value={password} onChange={(event) => { setPassword(event.target.value); setResult(null); }} maxLength={PASSWORD_MAX_LENGTH} placeholder={t("newPassword")} aria-label={t("newPassword")} autoComplete="new-password" />
        {password && !isPasswordValid && (
          <p className={styles.error} aria-live="polite">{t("errors.invalidPassword")}</p>
        )}
        <Input type="password" name="confirmPassword" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setResult(null); }} maxLength={PASSWORD_MAX_LENGTH} placeholder={t("confirmPassword")} aria-label={t("confirmPassword")} autoComplete="new-password" />
        {confirmPassword && !isMatched && (
          <p className={styles.error} aria-live="polite">{t("errors.mismatch")}</p>
        )}
        {result && (
          <p className={styles.error} role="alert">{t(`errors.${result}`)}</p>
        )}
        <Button type="submit" className={styles.submit} disabled={!canSubmit}>
          {isSending ? t("saving") : t("submit")}
        </Button>
      </form>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>{tCommon("logo")}</h1>
      <h2 className={styles.title}>{t("title")}</h2>
      {renderContent()}
      <nav className={styles.links}>
        <Link href="/">{t("login")}</Link>
      </nav>
    </div>
  );
}
