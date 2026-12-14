"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MIN_BIRTH_DATE, getDaysInMonth } from "../_utils/validation";
import authStyles from "../../_styles/auth-common.module.scss";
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

/**
 * 기능적 설명: 연도, 월, 일 선택지에 쓸 숫자 목록을 만든다.
 * 코드적 해석: start가 end 이하이면 1씩 증가, 크면 1씩 감소하는 방향을 정하고, 두 값의 차이만큼 항목을 만들어 문자열로 반환한다.
 *
 * @param start 시작 숫자
 * @param end 끝 숫자
 * @returns 문자열로 된 숫자 목록
 */
function range(start: number, end: number): string[] {
  const step = start <= end ? 1 : -1;
  return Array.from({ length: Math.abs(end - start) + 1 }, (_, index) => String(start + index * step));
}

/**
 * 기능적 설명: 생년월일을 연도, 월, 일 선택칸과 도움말 버튼으로 보여주는 입력 컴포넌트.
 * 코드적 해석: 현재 연도부터 최소 연도까지, 1~12월, 선택한 달의 일 수만큼 선택지를 만든다.
 * 선택이 바뀌면 부모에게 새 값을 전달하고, 세 선택칸 밖으로 포커스가 나가면 부모에게 알린다.
 *
 * @param props.value 현재 선택값
 * @param props.invalid 오류 표시 여부
 * @param props.errorId 오류 문구 요소의 id(접근성 연결용)
 * @param props.onChange 선택값 변경 시 호출
 * @param props.onLeave 선택칸 밖으로 포커스가 나갔을 때 호출
 * @param props.children 선택칸 아래에 표시할 내용(오류 문구 등)
 */
export default function BirthDateField({ value, invalid, errorId, onChange, onLeave, children }: Props) {
  const t = useTranslations("register");
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // 최근 연도부터 보이도록 내림차순으로 구성
  const options: Record<keyof BirthParts, string[]> = {
    year: range(new Date().getFullYear(), Number(MIN_BIRTH_DATE.slice(0, 4))),
    month: range(1, 12),
    day: range(1, getDaysInMonth(value.year, value.month)),
  };

  /**
   * 기능적 설명: 선택값을 반영하되, 바뀐 달에 없는 날짜가 남지 않도록 한다.
   * 코드적 해석: 바뀐 항목을 반영한 새 값을 만들고, 선택된 일이 그 달의 일 수를 넘으면 일 선택을 비운 뒤 부모에게 전달한다.
   *
   * @param part 바뀐 항목(연도, 월, 일)
   * @param selected 새로 선택한 값
   */
  function handleSelect(part: keyof BirthParts, selected: string) {
    const next = { ...value, [part]: selected };
    if (Number(next.day) > getDaysInMonth(next.year, next.month)) next.day = "";
    onChange(next);
  }

  /**
   * 기능적 설명: 세 선택칸 사이의 이동은 무시하고, 밖으로 포커스가 나갔을 때만 부모에게 알린다.
   * 코드적 해석: 포커스가 옮겨갈 대상이 이 영역 안에 없을 때만 onLeave를 호출한다.
   *
   * @param event 포커스 해제 이벤트
   */
  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) onLeave();
  }

  return (
    <fieldset className={authStyles.field} aria-describedby={errorId}>
      <legend className={authStyles.label}>{t("birthDate")}</legend>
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
          <div key={part} className={authStyles.selectBox}>
            <select
              name={`birth-${part}`}
              className={value[part] ? authStyles.select : `${authStyles.select} ${authStyles.empty}`}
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
