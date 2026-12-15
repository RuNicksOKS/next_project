"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button/Button";
import styles from "../_styles/chat.module.scss";

// 한 번에 보낼 수 있는 최대 글자 수
const MAX_MESSAGE_LENGTH = 4000;

type ChatInputProps = {
  // 응답을 기다리는 중 등으로 전송을 막아야 하는지
  isDisabled: boolean;
  onSend: (text: string) => void;
};

/**
 * 기능적 설명: 메시지 입력창과 전송 버튼. Enter로 전송하고 Shift+Enter로 줄바꿈한다.
 * 코드적 해석: 입력값을 상태로 관리하고, 내용에 맞춰 입력창 높이를 늘린다. 공백뿐인 입력이나 전송이 막힌 상태에서는 보내지 않는다.
 * 한글 같은 조합 입력 중의 Enter는 글자 확정용이므로 전송하지 않는다. 전송하면 입력값을 비운다.
 *
 * @param props.isDisabled 전송을 막을지 여부
 * @param props.onSend 정리된(앞뒤 공백 제거) 메시지를 받아 전송하는 함수
 */
export default function ChatInput({ isDisabled, onSend }: ChatInputProps) {
  const t = useTranslations("chat");
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const trimmedText = text.trim();
  const canSend = trimmedText.length > 0 && !isDisabled;

  // 입력값이 바뀔 때마다 높이를 내용 크기에 맞춘다. (최대 높이는 CSS가 제한)
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [text]);

  /**
   * 기능적 설명: 입력한 메시지를 전송한다.
   * 코드적 해석: 전송할 수 없는 상태면 아무것도 하지 않고, 가능하면 정리한 메시지를 넘기고 입력창을 비운다.
   */
  function submit() {
    if (!canSend) return;
    onSend(trimmedText);
    setText("");
  }

  /**
   * 기능적 설명: 전송 버튼을 눌렀을 때 전송한다.
   * 코드적 해석: 폼의 기본 동작(페이지 새로고침)을 막고 전송 처리를 호출한다.
   *
   * @param event 폼 제출 이벤트
   */
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  /**
   * 기능적 설명: Enter 키로 전송하고 Shift+Enter는 줄바꿈으로 둔다.
   * 코드적 해석: Shift 없이 Enter를 누르면 기본 줄바꿈을 막고 전송한다. 글자 조합 중이면 무시한다.
   *
   * @param event 키 입력 이벤트
   */
  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    submit();
  }

  return (
    <form className={styles.inputForm} onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        className={styles.textarea}
        value={text}
        rows={1}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder={t("placeholder")}
        aria-label={t("inputLabel")}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <Button type="submit" className={styles.sendButton} disabled={!canSend}>
        {t("send")}
      </Button>
    </form>
  );
}
