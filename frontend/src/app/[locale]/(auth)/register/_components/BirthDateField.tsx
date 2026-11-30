"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MIN_BIRTH_DATE, getDaysInMonth } from "../_utils/validation";
import styles from "../_styles/register.module.scss";

// 생년월일 선택칸의 값 (선택하지 않으면 빈 문자열)
export type BirthParts = { year: string; month: string; day: string };

type Props = {
  value: BirthParts;
  invalid: boolean;
  errorId?: string;
  onChange: (value: BirthParts) => void;
  onLeave: () => void;
  children?: React.ReactNode;
};

const PARTS = ["year", "month", "day"] as const;

// start부터 end까지의 숫자를 문자열 목록으로 만드는 함수 (start가 크면 내림차순)
function range(start: number, end: number): string[] {
  const step = start <= end ? 1 : -1;
  return Array.from({ length: Math.abs(end - start) + 1 }, (_, index) => String(start + index * step));
}

// 생년월일을 연도, 월, 일 선택칸과 도움말로 보여주는 컴포넌트
export default function BirthDateField({ value, invalid, errorId, onChange, onLeave, children }: Props) {
  const t = useTranslations("register");
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // 최근 연도부터 보이도록 내림차순으로 구성
  const options: Record<keyof BirthParts, string[]> = {
    year: range(new Date().getFullYear(), Number(MIN_BIRTH_DATE.slice(0, 4))),
    month: range(1, 12),
    day: range(1, getDaysInMonth(value.year, value.month)),
  };

  // 선택값을 반영하고, 바뀐 달에 없는 날짜는 선택을 해제하는 함수
  function handleSelect(part: keyof BirthParts, selected: string) {
    const next = { ...value, [part]: selected };
    if (Number(next.day) > getDaysInMonth(next.year, next.month)) next.day = "";
    onChange(next);
  }

  // 세 선택칸 밖으로 포커스가 나갔을 때만 알리는 함수
  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) onLeave();
  }

  return (
    <fieldset className={styles.field} aria-describedby={errorId}>
      <legend className={styles.label}>{t("birthDate")}</legend>
      <button
        type="button"
        className={styles.helpButton}
        aria-label={t("birthDateHelpLabel")}
        aria-expanded={isHelpOpen}
        aria-controls="birthDate-help"
        onClick={() => setIsHelpOpen((open) => !open)}
      >
        ?
      </button>
      <p id="birthDate-help" className={styles.helpText} hidden={!isHelpOpen}>{t("birthDateHelp")}</p>
      <div className={styles.selects} onBlur={handleBlur}>
        {PARTS.map((part) => (
          <div key={part} className={styles.selectBox}>
            <select
              name={`birth-${part}`}
              className={value[part] ? styles.select : `${styles.select} ${styles.empty}`}
              value={value[part]}
              onChange={(event) => handleSelect(part, event.target.value)}
              aria-label={t(`birthParts.${part}`)}
              aria-invalid={invalid}
              autoComplete={`bday-${part}`}
            >
              <option value="" disabled>{t(`birthParts.${part}`)}</option>
              {options[part].map((option) => (
                <option key={option} value={option}>{t(`birthOptions.${part}`, { value: option })}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {children}
    </fieldset>
  );
}
