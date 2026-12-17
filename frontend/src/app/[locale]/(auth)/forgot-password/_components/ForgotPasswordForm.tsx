"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Logo from "@/components/ui/Logo/Logo";
import EmailResetForm from "./EmailResetForm";
import PhoneResetForm from "./PhoneResetForm";
import styles from "../../_styles/auth-common.module.scss";

const METHODS = ["email", "phone"] as const;

type Method = (typeof METHODS)[number];

/**
 * 기능적 설명: 비밀번호를 찾을 방법(이메일, 핸드폰 번호)을 고르는 화면.
 * 코드적 해석: 선택한 방식을 상태로 저장하고, 값에 따라 EmailResetForm 또는 PhoneResetForm을 렌더링한다.
 */
export default function ForgotPasswordForm() {
  const t = useTranslations("forgotPassword");
  const [method, setMethod] = useState<Method>("email");

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>
        <Logo />
      </h1>
      <div className={styles.form}>
        {/* 회원가입의 성별 선택과 같은 모양의 선택 컨트롤 */}
        <fieldset className={styles.field}>
          <legend className={styles.label}>{t("method")}</legend>
          <div className={styles.options}>
            {METHODS.map((value) => (
              <label key={value} className={styles.option}>
                <input
                  type="radio"
                  name="method"
                  value={value}
                  checked={method === value}
                  onChange={() => setMethod(value)}
                />
                <span>{t(`methods.${value}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {method === "email" ? <EmailResetForm /> : <PhoneResetForm />}
      </div>
      <nav className={styles.links}>
        <Link href="/">{t("login")}</Link>
      </nav>
    </div>
  );
}
