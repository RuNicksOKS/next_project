"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { lookupAccounts, requestResetLink, type ResetAccount, type SendLinkResult } from "../_services/passwordReset";
import { COUNTRIES } from "../../register/_utils/countries";
import { PHONE_PATTERN, sanitizePhone } from "../../register/_utils/validation";
import styles from "../../_styles/auth-common.module.scss";
import resetStyles from "../_styles/forgot-password.module.scss";

type ErrorKey = "notFound" | Exclude<SendLinkResult, "success">;

/**
 * 기능적 설명: 핸드폰 번호로 가입 이메일을 확인하고, 그 메일로 재설정 링크를 받는 폼.
 * 코드적 해석: 번호 조회, 가린 이메일 선택, 링크 전송의 3단계로 진행한다.
 * 단계는 accounts(조회 결과)와 sentEmail(전송 완료 여부) 상태로 구분하며, 전송이 끝나면 안내 문구만 보여준다.
 */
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

  /**
   * 기능적 설명: 번호가 바뀌었는데 이전 조회 결과로 링크가 전송되는 것을 막는다.
   * 코드적 해석: 조회된 계정 목록, 선택값, 전송 완료 이메일, 오류 상태를 모두 초기값으로 되돌린다.
   */
  function clearResult() {
    setAccounts(null);
    setSelected("");
    setSentEmail("");
    setError(null);
  }

  /**
   * 기능적 설명: 입력한 번호로 가입된 이메일 계정을 조회한다.
   * 코드적 해석: 입력이 유효할 때 이전 결과를 비우고 조회 API를 호출한다.
   * 실패하면 해당 오류를, 결과가 없으면 notFound 오류를 표시하고, 계정이 있으면 목록을 저장한다. 계정이 하나뿐이면 자동으로 선택한다.
   */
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

  /**
   * 기능적 설명: 사용자가 확인한 이메일로 재설정 링크를 전송한다.
   * 코드적 해석: 계정의 선택값으로 전송 API를 호출한다. 성공하면 가린 이메일을 저장해 완료 화면으로 바꾸고,
   * 선택값이 만료되었으면(invalidSelection) 조회 전 상태로 되돌린 뒤 오류를 표시한다.
   *
   * @param account 사용자가 선택한 계정
   */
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

  /**
   * 기능적 설명: 현재 단계에 맞는 제출 동작을 실행한다. 처리 중에는 중복 제출을 막는다.
   * 코드적 해석: 기본 제출 동작을 막고, 아직 조회 전이면 계정 조회를, 계정을 선택한 상태면 링크 전송을 실행한다.
   *
   * @param event 폼 제출 이벤트
   */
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
