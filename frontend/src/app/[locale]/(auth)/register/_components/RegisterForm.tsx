"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import BirthDateField, { type BirthParts } from "./BirthDateField";
import VerifyEmailForm from "./VerifyEmailForm";
import { sendVerificationCode, type SignupData } from "../_services/emailVerification";
import {
  EMAIL_MAX_LENGTH,
  GENDERS,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  sanitizePhone,
  toBirthDate,
  validateRegister,
  type RegisterField,
  type RegisterValues,
} from "../_utils/validation";
import { NICKNAME_MAX_LENGTH } from "@/utils/nickname";
import { COUNTRIES } from "../_utils/countries";
import styles from "../_styles/register.module.scss";

// 생년월일은 선택칸 3개로 나누어 관리하므로 제외
const INITIAL_VALUES: Omit<RegisterValues, "birthDate"> = {
  email: "",
  password: "",
  confirmPassword: "",
  name: "",
  nickname: "",
  gender: "",
  country: "",
  phone: "",
};

const INITIAL_BIRTH: BirthParts = { year: "", month: "", day: "" };

// 회원가입 입력 폼을 보여주고 입력값을 검사하는 컴포넌트
export default function RegisterForm() {
  const t = useTranslations("register");
  const tCommon = useTranslations("common");
  const [values, setValues] = useState(INITIAL_VALUES);
  const [birth, setBirth] = useState(INITIAL_BIRTH);
  const [touched, setTouched] = useState<Partial<Record<RegisterField, boolean>>>({});
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<"emailTaken" | "tooMany" | "error" | null>(null);
  // 값이 있으면 인증번호 입력 화면을 표시 (인증번호를 보낸 시점의 입력값)
  const [pendingSignup, setPendingSignup] = useState<SignupData | null>(null);
  const errors = validateRegister({ ...values, birthDate: toBirthDate(birth.year, birth.month, birth.day) });
  // 모든 입력값에 오류가 없을 때만 가입 버튼을 활성화
  const isValid = Object.keys(errors).length === 0;

  // 사용자가 지나간 항목에만 보여줄 오류 코드를 반환하는 함수
  function visibleError(field: RegisterField) {
    return touched[field] ? errors[field] : undefined;
  }

  // 입력값이 바뀌면 상태에 저장하는 함수
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    // 휴대폰 번호는 입력하는 즉시 불필요한 기호를 제거
    const nextValue = name === "phone" ? sanitizePhone(value) : value;
    setValues((previous) => ({ ...previous, [name]: nextValue }));
    setSendError(null);
  }

  // 생년월일 선택이 바뀌면 상태에 저장하는 함수
  function handleBirthChange(next: BirthParts) {
    setBirth(next);
  }

  // 입력창에서 벗어나면 해당 항목의 오류 표시를 시작하는 함수
  function handleBlur(event: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name } = event.target;
    setTouched((previous) => ({ ...previous, [name]: true }));
  }

  // 이메일로 인증번호를 보내고, 성공하면 인증번호 입력 화면으로 전환하는 함수
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || isSending) return;

    const email = values.email.trim();
    setSendError(null);
    setIsSending(true);
    const result = await sendVerificationCode(email);
    setIsSending(false);

    if (result !== "success") {
      setSendError(result);
      return;
    }

    const { name, ...rest } = values;
    setPendingSignup({
      ...rest,
      email,
      username: name.trim(),
      birthDate: toBirthDate(birth.year, birth.month, birth.day),
    });
  }

  // 입력창에 공통으로 필요한 속성(값, 이벤트, 오류 연결)을 만드는 함수
  function fieldProps(field: keyof typeof INITIAL_VALUES) {
    const error = visibleError(field);
    return {
      name: field,
      value: values[field],
      onChange: handleChange,
      onBlur: handleBlur,
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `${field}-error` : undefined,
    };
  }

  // 항목 아래에 오류 문구를 그리는 함수
  function renderError(field: RegisterField) {
    const error = visibleError(field);
    if (!error) return null;
    return (
      <p id={`${field}-error`} className={styles.error} aria-live="polite">
        {t(`errors.${error}`)}
      </p>
    );
  }

  // 입력값은 이 컴포넌트에 남아 있으므로 돌아와도 유지됨
  if (pendingSignup) {
    return <VerifyEmailForm signupData={pendingSignup} onBack={() => setPendingSignup(null)} />;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>{tCommon("logo")}</h1>
      {/* method="post": 스크립트 로딩 전에 제출되어도 입력값이 URL에 남지 않도록 지정 */}
      <form className={styles.form} method="post" onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <Input {...fieldProps("email")} type="email" maxLength={EMAIL_MAX_LENGTH} placeholder={tCommon("email")} aria-label={tCommon("email")} autoComplete="email" />
          {renderError("email")}
        </div>

        <div className={styles.field}>
          <Input {...fieldProps("password")} type="password" maxLength={PASSWORD_MAX_LENGTH} placeholder={tCommon("password")} aria-label={tCommon("password")} autoComplete="new-password" />
          {renderError("password")}
        </div>

        <div className={styles.field}>
          <Input {...fieldProps("confirmPassword")} type="password" maxLength={PASSWORD_MAX_LENGTH} placeholder={t("confirmPassword")} aria-label={t("confirmPassword")} autoComplete="new-password" />
          {renderError("confirmPassword")}
        </div>

        <div className={styles.field}>
          <Input {...fieldProps("name")} type="text" maxLength={NAME_MAX_LENGTH} placeholder={t("name")} aria-label={t("name")} autoComplete="name" />
          {renderError("name")}
        </div>

        <div className={styles.field}>
          <Input {...fieldProps("nickname")} type="text" maxLength={NICKNAME_MAX_LENGTH} placeholder={t("nickname")} aria-label={t("nickname")} autoComplete="nickname" />
          {renderError("nickname")}
        </div>

        <fieldset
          className={styles.field}
          aria-describedby={visibleError("gender") ? "gender-error" : undefined}
          onBlur={(event) => {
            // 성별 선택 항목 밖으로 포커스가 나갔을 때만 오류 표시를 시작
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setTouched((previous) => ({ ...previous, gender: true }));
            }
          }}
        >
          <legend className={styles.label}>{t("gender")}</legend>
          <div className={styles.options}>
            {GENDERS.map((gender) => (
              <label key={gender} className={styles.option}>
                <input
                  type="radio"
                  name="gender"
                  value={gender}
                  checked={values.gender === gender}
                  onChange={handleChange}
                />
                <span>{t(`genders.${gender}`)}</span>
              </label>
            ))}
          </div>
          {renderError("gender")}
        </fieldset>

        <BirthDateField
          value={birth}
          invalid={Boolean(visibleError("birthDate"))}
          errorId={visibleError("birthDate") ? "birthDate-error" : undefined}
          onChange={handleBirthChange}
          onLeave={() => setTouched((previous) => ({ ...previous, birthDate: true }))}
        >
          {renderError("birthDate")}
        </BirthDateField>

        {/* 국가 선택과 휴대폰 번호를 하나의 입력칸처럼 붙여서 표시 */}
        <div className={styles.field}>
          <div className={styles.phoneRow}>
            <div className={`${styles.selectBox} ${styles.countryBox}`}>
              <select
                {...fieldProps("country")}
                className={values.country ? styles.select : `${styles.select} ${styles.empty}`}
                aria-label={t("country")}
                autoComplete="country"
              >
                <option value="" disabled>{t("country")}</option>
                {/* 칸이 좁아 이름이 잘려도 국가번호는 보이도록 번호를 앞에 표시 */}
                {COUNTRIES.map(({ code, dialCode }) => (
                  <option key={code} value={code}>{`${dialCode} ${t(`countries.${code}`)}`}</option>
                ))}
              </select>
            </div>
            <Input {...fieldProps("phone")} type="tel" inputMode="tel" placeholder={t("phone")} aria-label={t("phone")} autoComplete="tel-national" />
          </div>
          {renderError("country")}
          {renderError("phone")}
        </div>

        {sendError && (
          <p className={styles.error} role="alert">{t(`sendErrors.${sendError}`)}</p>
        )}
        {!isValid && (
          <p id="submit-hint" className={styles.hint}>{t("submitHint")}</p>
        )}
        <Button type="submit" className={styles.submit} disabled={!isValid || isSending} aria-describedby={isValid ? undefined : "submit-hint"}>
          {isSending ? t("sending") : t("submit")}
        </Button>
      </form>
      <nav className={styles.links}>
        <Link href="/">{t("login")}</Link>
      </nav>
    </div>
  );
}
