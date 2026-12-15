// AI 채팅 메시지 타입과 AI 응답 요청 API 호출
// 세션 쿠키를 주고받아야 하므로 요청에 credentials: "include"를 지정
import { fetchSession } from "@/api/session";

// 메시지를 보낸 쪽 (user: 회원, assistant: AI)
export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  // 화면에서 목록을 구분하기 위한 번호
  id: number;
  role: ChatRole;
  // AI 응답은 마크다운 형식의 문자열, 회원 메시지는 일반 문자열
  content: string;
};

// 화면에 표시할 오류 종류 (번역 파일의 chat.errors 항목 이름)
// tooMany: 요청 횟수 초과, inProgress: 이전 답변 작성 중, busy: 사용자가 많음, failed: 그 외 실패
export type ChatError = "tooMany" | "inProgress" | "busy" | "failed";

export type SendChatMessageResult =
  | { status: "success"; reply: string }
  | { status: "anonymous" }
  | { status: "error"; error: ChatError };

/**
 * 기능적 설명: 현재 대화 내용을 AI에게 보내고 답변을 한 번에 받아온다.
 * 코드적 해석: 먼저 세션을 조회해 최신 CSRF 토큰을 얻는다(비로그인이나 조회 실패면 바로 결과 반환).
 * 대화 내용에서 보낸 쪽과 글만 골라 POST로 요청하고, 응답 상태 401은 anonymous, 429는 tooMany, 409는 inProgress, 503은 busy로 변환한다.
 * 성공이면 답변을 돌려주고, 그 외 실패나 연결 오류, 답변이 없는 응답은 failed로 변환한다.
 *
 * @param messages 지금까지의 대화 내용 (마지막은 회원이 방금 보낸 메시지)
 * @returns 답변 요청 결과
 */
export async function sendChatMessage(messages: ChatMessage[]): Promise<SendChatMessageResult> {
  const session = await fetchSession();
  if (session.status === "anonymous") return { status: "anonymous" };
  if (session.status === "error") return { status: "error", error: "failed" };

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/chat/`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-CSRFToken": session.csrfToken },
      body: JSON.stringify({
        messages: messages.map(({ role, content }) => ({ role, content })),
      }),
    });

    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 429) return { status: "error", error: "tooMany" };
    if (response.status === 409) return { status: "error", error: "inProgress" };
    if (response.status === 503) return { status: "error", error: "busy" };
    if (!response.ok) return { status: "error", error: "failed" };

    const data = await response.json();
    if (typeof data.reply !== "string") return { status: "error", error: "failed" };
    return { status: "success", reply: data.reply };
  } catch {
    return { status: "error", error: "failed" };
  }
}
