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
  | { status: "success" }
  | { status: "anonymous" }
  | { status: "error"; error: ChatError };

// 스트리밍 응답의 한 줄에 담긴 이벤트 (delta: 답변 조각, done: 끝, error: 도중 실패)
type ChatEvent = { type: "delta"; text: string } | { type: "done" } | { type: "error" };

/**
 * 기능적 설명: 스트리밍 응답을 끝까지 읽으며 답변 조각을 전달한다.
 * 코드적 해석: 받은 바이트를 글로 바꿔 모으고, 줄이 완성될 때마다 이벤트로 해석한다. 조각이면 onDelta로 넘기고,
 * 빈 줄(연결 유지 신호)은 건너뛴다. 끝 이벤트를 받으면 성공, 오류 이벤트를 받거나 끝 이벤트 없이 닫히면 실패로 본다.
 *
 * @param body 응답 본문
 * @param onDelta 답변 조각을 받는 함수
 * @returns 답변을 끝까지 받았는지 여부
 */
async function readReply(body: ReadableStream<Uint8Array>, onDelta: (text: string) => void): Promise<boolean> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) return false;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    // 마지막 조각은 아직 줄이 끝나지 않았을 수 있으므로 남겨 둔다.
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line) continue;
      const event: ChatEvent = JSON.parse(line);
      if (event.type === "done") return true;
      if (event.type === "error") return false;
      onDelta(event.text);
    }
  }
}

/**
 * 기능적 설명: 현재 대화 내용을 AI에게 보내고 답변을 만들어지는 대로 받아온다.
 * 코드적 해석: 먼저 세션을 조회해 최신 CSRF 토큰을 얻는다(비로그인이나 조회 실패면 바로 결과 반환).
 * 대화 내용에서 보낸 쪽과 글만 골라 POST로 요청하고, 응답 상태 401은 anonymous, 429는 tooMany, 409는 inProgress, 503은 busy로 변환한다.
 * 성공 응답이면 답변 조각을 onDelta로 넘기며 끝까지 읽고, 그 외 실패나 연결 오류, 중간에 끊긴 답변은 failed로 변환한다.
 *
 * @param messages 지금까지의 대화 내용 (마지막은 회원이 방금 보낸 메시지)
 * @param onDelta 답변 조각을 받는 함수
 * @param signal 화면을 벗어날 때 요청을 취소하는 신호
 * @returns 답변 요청 결과
 */
export async function sendChatMessage(
  messages: ChatMessage[],
  onDelta: (text: string) => void,
  signal: AbortSignal,
): Promise<SendChatMessageResult> {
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
      signal,
    });

    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 429) return { status: "error", error: "tooMany" };
    if (response.status === 409) return { status: "error", error: "inProgress" };
    if (response.status === 503) return { status: "error", error: "busy" };
    if (!response.ok || !response.body) return { status: "error", error: "failed" };

    const isComplete = await readReply(response.body, onDelta);
    if (!isComplete) return { status: "error", error: "failed" };
    return { status: "success" };
  } catch {
    return { status: "error", error: "failed" };
  }
}
