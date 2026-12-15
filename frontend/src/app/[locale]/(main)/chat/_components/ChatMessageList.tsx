"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { ChatError, ChatMessage as ChatMessageData } from "../_services/chat";
import ChatMessage from "./ChatMessage";
import styles from "../_styles/chat.module.scss";

type ChatMessageListProps = {
  messages: ChatMessageData[];
  // AI 응답을 기다리는 중인지
  isWaiting: boolean;
  // 마지막 응답을 받지 못한 이유 (실패하지 않았으면 null)
  error: ChatError | null;
};

/**
 * 기능적 설명: 대화 내용을 순서대로 보여주는 스크롤 영역. 새 내용이 생기면 맨 아래로 이동한다.
 * 코드적 해석: 메시지가 없으면 안내 문구를, 있으면 메시지를 차례로 그린다. 응답 대기 중이면 대기 표시를, 실패했으면 이유에 맞는 오류 안내를 목록 끝에 붙인다.
 * 메시지나 상태가 바뀔 때마다 목록 맨 끝의 빈 요소가 화면에 보이도록 스크롤한다.
 *
 * @param props.messages 표시할 메시지 목록
 * @param props.isWaiting AI 응답 대기 여부
 * @param props.error 응답 실패 이유
 */
export default function ChatMessageList({ messages, isWaiting, error }: ChatMessageListProps) {
  const t = useTranslations("chat");
  const endRef = useRef<HTMLDivElement>(null);

  // 메시지, 대기 표시, 오류 안내가 바뀌면 맨 아래로 스크롤한다.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isWaiting, error]);

  return (
    <div className={styles.messageList} role="log" aria-live="polite" aria-label={t("messageListLabel")}>
      {messages.length === 0 && !isWaiting && <p className={styles.empty}>{t("empty")}</p>}
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      {isWaiting && <p className={styles.status}>{t("waiting")}</p>}
      {error && (
        <p className={styles.error} role="alert">
          {t(`errors.${error}`)}
        </p>
      )}
      <div ref={endRef} />
    </div>
  );
}
