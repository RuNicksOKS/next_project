"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { fetchSession } from "@/api/session";
import { useRouter } from "@/i18n/navigation";
import { sendChatMessage, type ChatError, type ChatMessage } from "../_services/chat";
import ChatInput from "./ChatInput";
import ChatMessageList from "./ChatMessageList";
import styles from "../_styles/chat.module.scss";

/**
 * 기능적 설명: 회원과 게스트가 쓸 수 있는 AI 채팅 화면. 대화 내용을 보여주고 새 메시지를 보내 AI 응답을 받는다.
 * 코드적 해석: 화면이 표시되면 로그인 상태를 조회해 비로그인이면 로그인 화면으로 이동하고, 조회에 실패하면 재시도 안내를 보여준다.
 * 회원이나 게스트임을 확인하면 대화 화면을 표시한다. 대화 내용은 이 화면의 상태로만 가지므로 페이지를 떠나거나 새로고침하면 사라진다.
 * 메시지를 보내면 회원 메시지를 목록에 먼저 추가하고 지금까지의 대화 전체를 보낸 뒤 AI 응답을 받는 대로 표시한다.
 * 실패하면 오류 안내를 표시한다. 답변을 받는 동안에는 추가 전송을 막고, 화면을 벗어나면 요청을 취소한다.
 */
export default function ChatView() {
  const t = useTranslations("chat");
  const router = useRouter();
  const [isChecked, setIsChecked] = useState(false);
  const [hasSessionError, setHasSessionError] = useState(false);
  // 값이 바뀌면 로그인 상태를 다시 조회
  const [attempt, setAttempt] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // 답변을 받는 중인지 (첫 글자를 기다리는 시간 포함)
  const [isReplying, setIsReplying] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  // 메시지마다 겹치지 않는 번호를 붙이기 위한 카운터
  const nextIdRef = useRef(1);
  // 진행 중인 요청을 취소하기 위한 값
  const abortRef = useRef<AbortController | null>(null);

  // 화면을 벗어나면 받고 있던 답변 요청을 취소한다.
  useEffect(() => () => abortRef.current?.abort(), []);

  // 처음 표시될 때와 다시 시도할 때 로그인 상태를 조회한다.
  // 응답이 오기 전에 화면을 벗어나면 isActive가 false가 되어 결과를 무시한다.
  useEffect(() => {
    let isActive = true;

    /**
     * 기능적 설명: 로그인 상태를 조회해 상태에 맞게 화면을 처리한다.
     * 코드적 해석: 세션을 조회한 뒤 비로그인이면 로그인 화면으로 이동, 오류면 오류 표시, 회원이나 게스트면 대화 화면을 표시하도록 표시한다.
     */
    async function checkSession() {
      const session = await fetchSession();
      if (!isActive) return;

      if (session.status === "anonymous") {
        router.replace("/");
      } else if (session.status === "error") {
        setHasSessionError(true);
      } else {
        setIsChecked(true);
      }
    }

    checkSession();

    return () => {
      isActive = false;
    };
  }, [router, attempt]);

  /**
   * 기능적 설명: 로그인 상태 조회에 실패한 뒤 다시 시도한다.
   * 코드적 해석: 오류 표시를 지우고 attempt 값을 1 늘려, 이 값을 의존하는 조회 효과가 다시 실행되게 한다.
   */
  function handleRetry() {
    setHasSessionError(false);
    setAttempt((current) => current + 1);
  }

  /**
   * 기능적 설명: 방문자가 입력한 메시지를 보내고 AI 응답을 받는 대로 목록에 표시한다.
   * 코드적 해석: 답변을 받는 중이면 무시한다. 오류 표시를 지우고 회원 메시지를 붙인 새 대화 목록을 만들어 화면에 반영한 뒤,
   * 그 목록 전체를 보내 응답을 요청한다. 답변 조각이 올 때마다 AI 메시지에 이어 붙인다. 비로그인이면 로그인 화면으로 이동하며,
   * 실패하면 받은 부분은 남기고 오류를 표시한다.
   *
   * @param text 회원이 입력한 메시지
   */
  async function handleSend(text: string) {
    if (isReplying) return;

    const userMessage: ChatMessage = { id: nextIdRef.current++, role: "user", content: text };
    const conversation = [...messages, userMessage];
    const replyId = nextIdRef.current++;
    const controller = new AbortController();
    let reply = "";
    abortRef.current = controller;
    setError(null);
    setMessages(conversation);
    setIsReplying(true);

    const result = await sendChatMessage(
      conversation,
      (delta) => {
        reply += delta;
        // 공백만 온 동안에는 빈 말풍선을 만들지 않는다.
        if (!reply.trim()) return;
        setMessages([...conversation, { id: replyId, role: "assistant", content: reply }]);
      },
      controller.signal,
    );
    if (controller.signal.aborted) return;
    setIsReplying(false);

    if (result.status === "anonymous") {
      router.replace("/");
    } else if (result.status === "error") {
      setError(result.error);
    }
  }

  if (hasSessionError) {
    return (
      <main className={styles.chat}>
        <div className={styles.sessionError}>
          <p>{t("loadError")}</p>
          <button type="button" className={styles.retryButton} onClick={handleRetry}>
            {t("retry")}
          </button>
        </div>
      </main>
    );
  }

  // 로그인 확인이 끝나기 전에는 대화 화면을 그리지 않는다.
  if (!isChecked) return null;

  return (
    <main className={styles.chat}>
      <h1 className={styles.title}>{t("title")}</h1>
      <ChatMessageList
        messages={messages}
        isWaiting={isReplying && messages.at(-1)?.role === "user"}
        error={error}
      />
      <ChatInput isDisabled={isReplying} onSend={handleSend} />
    </main>
  );
}
