"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import Logo from "@/components/ui/Logo/Logo";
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
import { NICKNAME_MAX_LENGTH } from "@/validation/nickname";
import { COUNTRIES } from "../_utils/countries";
import authStyles from "../../_styles/auth-common.module.scss";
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

/**
 * 기능적 설명: 회원가입 입력 폼을 보여주고 입력값을 검사하는 컴포넌트.
 * 코드적 해석: 입력할 때마다 전체 값을 검사해 오류를 계산하고, 사용자가 지나간 항목에만 오류를 보여준다.
 * 모든 값이 유효할 때 제출할 수 있으며, 제출하면 인증번호를 전송하고 성공 시 인증번호 입력 화면(VerifyEmailForm)으로 전환한다.
 */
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

  /**
   * 기능적 설명: 사용자가 아직 지나가지 않은 항목에는 오류를 보여주지 않도록 거른다.
   * 코드적 해석: 해당 항목이 touched 상태일 때만 검사 오류를 반환하고, 아니면 undefined를 반환한다.
   *
   * @param field 입력 항목 이름
   * @returns 화면에 보여줄 오류 코드 또는 undefined
   */
  function visibleError(field: RegisterField) {
    return touched[field] ? errors[field] : undefined;
  }

  /**
   * 기능적 설명: 입력값이 바뀌면 상태에 저장하고 이전 전송 오류를 지운다.
   * 코드적 해석: 입력 요소의 name을 키로 값을 갱신한다. 휴대폰 번호는 저장 전에 불필요한 기호를 제거한다.
   *
   * @param event 입력 변경 이벤트
   */
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    // 휴대폰 번호는 입력하는 즉시 불필요한 기호를 제거
    const nextValue = name === "phone" ? sanitizePhone(value) : value;
    setValues((previous) => ({ ...previous, [name]: nextValue }));
    setSendError(null);
  }

  /**
   * 기능적 설명: 생년월일 선택값을 상태에 저장한다.
   * 코드적 해석: BirthDateField가 전달한 연도, 월, 일 값을 그대로 birth 상태에 반영한다.
   *
   * @param next 새 생년월일 선택값
   */
  function handleBirthChange(next: BirthParts) {
    setBirth(next);
  }

  /**
   * 기능적 설명: 입력창에서 벗어난 항목부터 오류를 보여주기 시작한다.
   * 코드적 해석: 포커스가 빠진 요소의 name을 touched 상태에 true로 기록한다.
   *
   * @param event 포커스 해제 이벤트
   */
  function handleBlur(event: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name } = event.target;
    setTouched((previous) => ({ ...previous, [name]: true }));
  }

  /**
   * 기능적 설명: 입력한 이메일로 인증번호를 보내고, 성공하면 인증번호 입력 화면으로 전환한다.
   * 코드적 해석: 기본 제출 동작을 막고 입력이 유효하며 전송 중이 아닐 때만 진행한다.
   * 인증번호 전송을 요청해 실패하면 오류를 저장하고 중단하며, 성공하면 입력값을 가입 요청 형식으로 정리해 pendingSignup에 저장한다.
   *
   * @param event 폼 제출 이벤트
   */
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

  /**
   * 기능적 설명: 입력창마다 반복되는 공통 속성을 한 번에 만들어준다.
   * 코드적 해석: 항목의 현재 값, 변경과 포커스 해제 핸들러를 담고, 보여줄 오류가 있으면 오류 문구 id와 연결(aria)한 객체를 반환한다.
   *
   * @param field 입력 항목 이름
   * @returns 입력창에 펼쳐서 전달할 속성 객체
   */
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

  /**
   * 기능적 설명: 항목 아래에 오류 문구를 표시한다.
   * 코드적 해석: 보여줄 오류가 없으면 null을 반환하고, 있으면 오류 코드에 맞는 번역 문구를 담은 요소를 반환한다.
   *
   * @param field 입력 항목 이름
   * @returns 오류 문구 요소 또는 null
   */
  function renderError(field: RegisterField) {
    const error = visibleError(field);
    if (!error) return null;
    return (
      <p id={`${field}-error`} className={authStyles.error} aria-live="polite">
        {t(`errors.${error}`)}
      </p>
    );
  }

  // 입력값은 이 컴포넌트에 남아 있으므로 돌아와도 유지됨
  if (pendingSignup) {
    return <VerifyEmailForm signupData={pendingSignup} onBack={() => setPendingSignup(null)} />;
  }

  return (
    <div className={authStyles.container}>
      <h1 className={authStyles.logo}>
        <Logo />
      </h1>
      {/* method="post": 스크립트 로딩 전에 제출되어도 입력값이 URL에 남지 않도록 지정 */}
      <form className={authStyles.form} method="post" onSubmit={handleSubmit} noValidate>
        <div className={authStyles.field}>
          <Input {...fieldProps("email")} type="email" maxLength={EMAIL_MAX_LENGTH} placeholder={tCommon("email")} aria-label={tCommon("email")} autoComplete="email" />
          {renderError("email")}
        </div>

        <div className={authStyles.field}>
          <Input {...fieldProps("password")} type="password" maxLength={PASSWORD_MAX_LENGTH} placeholder={tCommon("password")} aria-label={tCommon("password")} autoComplete="new-password" />
          {renderError("password")}
        </div>

        <div className={authStyles.field}>
          <Input {...fieldProps("confirmPassword")} type="password" maxLength={PASSWORD_MAX_LENGTH} placeholder={t("confirmPassword")} aria-label={t("confirmPassword")} autoComplete="new-password" />
          {renderError("confirmPassword")}
        </div>

        <div className={authStyles.field}>
          <Input {...fieldProps("name")} type="text" maxLength={NAME_MAX_LENGTH} placeholder={t("name")} aria-label={t("name")} autoComplete="name" />
          {renderError("name")}
        </div>

        <div className={authStyles.field}>
          <Input {...fieldProps("nickname")} type="text" maxLength={NICKNAME_MAX_LENGTH} placeholder={t("nickname")} aria-label={t("nickname")} autoComplete="nickname" />
          {renderError("nickname")}
        </div>

        <fieldset
          className={authStyles.field}
          aria-describedby={visibleError("gender") ? "gender-error" : undefined}
          onBlur={(event) => {
            // 성별 선택 항목 밖으로 포커스가 나갔을 때만 오류 표시를 시작
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setTouched((previous) => ({ ...previous, gender: true }));
            }
          }}
        >
          <legend className={authStyles.label}>{t("gender")}</legend>
          <div className={authStyles.options}>
            {GENDERS.map((gender) => (
              <label key={gender} className={authStyles.option}>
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
        <div className={authStyles.field}>
          <div className={authStyles.phoneRow}>
            <div className={`${authStyles.selectBox} ${authStyles.countryBox}`}>
              <select
                {...fieldProps("country")}
                className={values.country ? authStyles.select : `${authStyles.select} ${authStyles.empty}`}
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
          <p className={authStyles.error} role="alert">{t(`sendErrors.${sendError}`)}</p>
        )}
        {!isValid && (
          <p id="submit-hint" className={styles.hint}>{t("submitHint")}</p>
        )}
        <Button type="submit" className={authStyles.submit} disabled={!isValid || isSending} aria-describedby={isValid ? undefined : "submit-hint"}>
          {isSending ? t("sending") : t("submit")}
        </Button>
      </form>
      <nav className={authStyles.links}>
        <Link href="/">{t("login")}</Link>
      </nav>
    </div>
  );
}
