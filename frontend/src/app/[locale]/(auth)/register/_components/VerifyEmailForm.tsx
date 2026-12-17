"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import Logo from "@/components/ui/Logo/Logo";
import { sendVerificationCode, signupWithCode, type SignupData } from "../_services/emailVerification";
import authStyles from "../../_styles/auth-common.module.scss";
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

/**
 * 기능적 설명: 이메일로 받은 인증번호를 입력받아 회원가입을 완료하는 화면.
 * 코드적 해석: 인증번호는 6자리가 채워졌을 때만 제출할 수 있다. 제출하면 가입을 요청해 결과에 따라 완료 문구 또는 오류를 보여주고,
 * 인증번호 재전송과 이전 화면으로 돌아가기도 지원한다.
 *
 * @param props.signupData 가입 화면에서 입력한 회원 정보
 * @param props.onBack 입력 화면으로 돌아갈 때 호출
 */
export default function VerifyEmailForm({ signupData, onBack }: Props) {
  const { email } = signupData;
  const t = useTranslations("register");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [pending, setPending] = useState<"verify" | "resend" | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const canSubmit = code.length === CODE_LENGTH && !pending;

  /**
   * 기능적 설명: 인증번호 입력값을 영문 대문자와 숫자만 남겨 저장한다. 인증번호는 대문자로 비교되기 때문이다.
   * 코드적 해석: 전각 문자를 반각으로 바꾸고 대문자로 변환한 뒤 영문과 숫자 외 문자를 제거하고, 마지막에 6자리로 자른다. 입력이 바뀌면 이전 메시지는 지운다.
   *
   * @param event 입력 변경 이벤트
   */
  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    // 공백이 섞인 번호를 붙여넣어도 잘리지 않도록 정리한 뒤에 길이를 제한
    const cleaned = event.target.value.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "");
    setCode(cleaned.slice(0, CODE_LENGTH));
    setMessage(null);
  }

  /**
   * 기능적 설명: 인증번호 확인과 회원가입을 요청한다.
   * 코드적 해석: 기본 제출 동작을 막고 제출 가능할 때만 진행한다. 확인 중 상태로 바꿔 가입 API를 호출하고,
   * 성공하면 완료 상태로, 실패하면 결과에 맞는 오류 메시지를 저장한다.
   *
   * @param event 폼 제출 이벤트
   */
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

  /**
   * 기능적 설명: 새 인증번호를 다시 받는다.
   * 코드적 해석: 재전송 중 상태로 바꿔 인증번호 전송 API를 호출한다. 성공하면 입력칸을 비우고 안내 메시지를, 실패하면 오류 메시지를 저장한다.
   */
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
    <div className={authStyles.container}>
      <h1 className={authStyles.logo}>
        <Logo />
      </h1>
      <h2 className={authStyles.title}>{t("verify.title")}</h2>

      {isCompleted ? (
        <p className={authStyles.notice} role="status">{t("verify.completed")}</p>
      ) : (
        <form className={authStyles.form} method="post" onSubmit={handleSubmit} noValidate>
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
            <p className={message.type === "error" ? authStyles.error : authStyles.notice} role={message.type === "error" ? "alert" : "status"}>
              {t(message.key)}
            </p>
          )}
          <Button type="submit" className={authStyles.submit} disabled={!canSubmit}>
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

      <nav className={authStyles.links}>
        <Link href="/">{t("login")}</Link>
      </nav>
    </div>
  );
}
