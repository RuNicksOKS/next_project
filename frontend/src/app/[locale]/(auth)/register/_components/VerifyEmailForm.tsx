"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { sendVerificationCode, signupWithCode, type SignupData } from "../_services/emailVerification";
import styles from "../_styles/register.module.scss";

// 백엔드가 만드는 인증번호 길이 (영문 대문자 + 숫자)
const CODE_LENGTH = 6;

type Props = {
  signupData: SignupData;
  onBack: () => void;
};

type Message =
  | { type: "error"; key: `verify.errors.${"invalidCode" | "tooManyAttempts" | "expired" | "emailTaken" | "invalidInput" | "error"}` | `sendErrors.${"emailTaken" | "tooMany" | "error"}` }
  | { type: "notice"; key: "verify.resent" };

// 이메일로 받은 인증번호를 입력받아 회원가입을 완료하는 화면 컴포넌트
export default function VerifyEmailForm({ signupData, onBack }: Props) {
  const { email } = signupData;
  const t = useTranslations("register");
  const tCommon = useTranslations("common");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [pending, setPending] = useState<"verify" | "resend" | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const canSubmit = code.length === CODE_LENGTH && !pending;

  // 영문과 숫자만 남기고 대문자로 바꿔 저장하는 함수 (인증번호는 대문자로 비교됨)
  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    // 공백이 섞인 번호를 붙여넣어도 잘리지 않도록 정리한 뒤에 길이를 제한
    const cleaned = event.target.value.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "");
    setCode(cleaned.slice(0, CODE_LENGTH));
    setMessage(null);
  }

  // 인증번호 확인과 회원가입을 요청하는 함수
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setPending("verify");
    setMessage(null);
    const result = await signupWithCode(signupData, code);
    setPending(null);

    if (result === "success") setIsCompleted(true);
    else setMessage({ type: "error", key: `verify.errors.${result}` });
  }

  // 새 인증번호 전송을 요청하는 함수
  async function handleResend() {
    setPending("resend");
    setMessage(null);
    const result = await sendVerificationCode(email);
    setPending(null);

    if (result === "success") {
      setCode("");
      setMessage({ type: "notice", key: "verify.resent" });
    } else {
      setMessage({ type: "error", key: `sendErrors.${result}` });
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>{tCommon("logo")}</h1>
      <h2 className={styles.title}>{t("verify.title")}</h2>

      {isCompleted ? (
        <p className={styles.notice} role="status">{t("verify.completed")}</p>
      ) : (
        <form className={styles.form} method="post" onSubmit={handleSubmit} noValidate>
          <p className={styles.description}>
            {t("verify.description", { email })}
            <br />
            {t("verify.validity")}
          </p>
          <Input
            type="text"
            name="verificationCode"
            className={styles.code}
            value={code}
            onChange={handleChange}
            placeholder={t("verify.codeLabel")}
            aria-label={t("verify.codeLabel")}
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus
          />
          {message && (
            <p className={message.type === "error" ? styles.error : styles.notice} role={message.type === "error" ? "alert" : "status"}>
              {t(message.key)}
            </p>
          )}
          <Button type="submit" className={styles.submit} disabled={!canSubmit}>
            {pending === "verify" ? t("verify.checking") : t("verify.submit")}
          </Button>
          <button type="button" className={styles.textButton} onClick={handleResend} disabled={Boolean(pending)}>
            {pending === "resend" ? t("sending") : t("verify.resend")}
          </button>
          <button type="button" className={styles.textButton} onClick={onBack} disabled={Boolean(pending)}>
            {t("verify.back")}
          </button>
        </form>
      )}

      <nav className={styles.links}>
        <Link href="/">{t("login")}</Link>
      </nav>
    </div>
  );
}
