"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { lookupAccounts, requestResetLink, type ResetAccount, type SendLinkResult } from "../_services/passwordReset";
import { COUNTRIES } from "../../register/_utils/countries";
import { PHONE_PATTERN, sanitizePhone } from "../../register/_utils/validation";
import styles from "../../register/_styles/register.module.scss";
import resetStyles from "../_styles/forgot-password.module.scss";

type ErrorKey = "notFound" | Exclude<SendLinkResult, "success">;

// 코드적 해석: 번호 조회 → 가린 이메일 선택 → 링크 전송의 단계를 accounts와 sentEmail 상태로 구분
// 기능적 설명: 핸드폰 번호로 가입 이메일을 확인하고 그 메일로 재설정 링크를 받는 폼
export default function PhoneResetForm() {
  const t = useTranslations("forgotPassword");
  const tRegister = useTranslations("register");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  // null이면 조회 전, 값이 있으면 조회된 계정 목록
  const [accounts, setAccounts] = useState<ResetAccount[] | null>(null);
  const [selected, setSelected] = useState("");
  const [sentEmail, setSentEmail] = useState("");
  const [error, setError] = useState<ErrorKey | null>(null);
  const [isPending, setIsPending] = useState(false);
  const canLookup = country !== "" && PHONE_PATTERN.test(phone);
  const selectedAccount = accounts?.find((account) => account.selection === selected);

  // 코드적 해석: 조회 결과, 선택, 전송 결과, 오류 상태를 초기화
  // 기능적 설명: 번호가 바뀌었는데 이전 조회 결과로 전송되는 것을 방지
  function clearResult() {
    setAccounts(null);
    setSelected("");
    setSentEmail("");
    setError(null);
  }

  // 코드적 해석: 번호로 계정을 조회해 결과가 하나면 바로 선택하고, 없으면 오류 표시
  // 기능적 설명: 입력한 번호의 가입 이메일 확인
  async function lookup() {
    if (!canLookup) return;

    setIsPending(true);
    clearResult();
    const result = await lookupAccounts(country, phone);
    setIsPending(false);

    if (result.status !== "success") {
      setError(result.status);
    } else if (result.accounts.length === 0) {
      setError("notFound");
    } else {
      setAccounts(result.accounts);
      if (result.accounts.length === 1) setSelected(result.accounts[0].selection);
    }
  }

  // 코드적 해석: 선택값으로 전송을 요청하며, 선택값이 만료되면 조회 전 상태로 되돌림
  // 기능적 설명: 사용자가 맞다고 확인한 메일로 재설정 링크 전송
  async function sendLink(account: ResetAccount) {
    setIsPending(true);
    setError(null);
    const result = await requestResetLink({ selection: account.selection });
    setIsPending(false);

    if (result === "success") {
      setSentEmail(account.maskedEmail);
      return;
    }
    if (result === "invalidSelection") clearResult();
    setError(result);
  }

  // 코드적 해석: 조회 전에는 조회를, 계정을 선택한 뒤에는 링크 전송을 실행
  // 기능적 설명: 단계에 맞는 제출 처리 (중복 제출 방지)
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    if (!accounts) await lookup();
    else if (selectedAccount) await sendLink(selectedAccount);
  }

  if (sentEmail) {
    return <p className={styles.notice} role="status">{t("linkSent", { email: sentEmail })}</p>;
  }

  return (
    <form className={styles.form} method="post" onSubmit={handleSubmit} noValidate>
      {/* 국가 선택과 번호를 회원가입 화면과 같은 모양으로 표시 */}
      <div className={styles.phoneRow}>
        <div className={`${styles.selectBox} ${styles.countryBox}`}>
          <select
            name="country"
            className={country ? styles.select : `${styles.select} ${styles.empty}`}
            value={country}
            onChange={(event) => {
              setCountry(event.target.value);
              clearResult();
            }}
            disabled={isPending}
            aria-label={tRegister("country")}
            autoComplete="country"
          >
            <option value="" disabled>{tRegister("country")}</option>
            {COUNTRIES.map(({ code, dialCode }) => (
              <option key={code} value={code}>{`${dialCode} ${tRegister(`countries.${code}`)}`}</option>
            ))}
          </select>
        </div>
        <Input
          type="tel"
          name="phone"
          inputMode="tel"
          value={phone}
          onChange={(event) => {
            setPhone(sanitizePhone(event.target.value));
            clearResult();
          }}
          disabled={isPending}
          placeholder={tRegister("phone")}
          aria-label={tRegister("phone")}
          autoComplete="tel-national"
        />
      </div>

      {accounts && (
        <fieldset className={resetStyles.accounts}>
          <legend>{accounts.length === 1 ? t("confirmOne") : t("confirmMany")}</legend>
          {accounts.map((account) => (
            <label key={account.selection} className={resetStyles.account}>
              <input
                type="radio"
                name="account"
                checked={selected === account.selection}
                onChange={() => setSelected(account.selection)}
                disabled={isPending}
              />
              <span>{account.maskedEmail}</span>
            </label>
          ))}
        </fieldset>
      )}

      {error && (
        <p className={styles.error} role="alert">{t(`errors.${error}`)}</p>
      )}

      {accounts ? (
        <Button type="submit" className={styles.submit} disabled={!selectedAccount || isPending}>
          {isPending ? t("sending") : t("confirmEmail")}
        </Button>
      ) : (
        <Button type="submit" className={styles.submit} disabled={!canLookup || isPending}>
          {isPending ? t("searching") : t("lookup")}
        </Button>
      )}
    </form>
  );
}
