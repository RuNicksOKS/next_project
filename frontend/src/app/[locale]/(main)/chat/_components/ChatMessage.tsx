import ReactMarkdown from "react-markdown";
import type { ChatMessage as ChatMessageData } from "../_services/chat";
import styles from "../_styles/chat.module.scss";

/**
 * 기능적 설명: 대화 말풍선 한 개. 회원 메시지는 오른쪽에 그대로, AI 응답은 왼쪽에 마크다운(목록, 코드블록 등)으로 표시한다.
 * 코드적 해석: 보낸 쪽에 따라 말풍선 모양을 정한다. 회원 메시지는 입력한 줄바꿈을 유지한 일반 문자열로 그리고,
 * AI 응답은 마크다운 변환기로 그린다. 변환기는 응답에 섞인 HTML을 해석하지 않으므로 악성 태그가 실행되지 않는다.
 * 응답 안의 링크는 새 탭에서 열고 이전 페이지 정보가 넘어가지 않게 한다.
 *
 * @param props.message 표시할 메시지
 */
export default function ChatMessage({ message }: { message: ChatMessageData }) {
  if (message.role === "user") {
    return <div className={`${styles.bubble} ${styles.bubbleUser}`}>{message.content}</div>;
  }

  return (
    <div className={`${styles.bubble} ${styles.bubbleAssistant}`}>
      <div className={styles.markdown}>
        <ReactMarkdown
          components={{
            a: ({ node, ...props }) => {
              void node;
              return <a {...props} target="_blank" rel="noopener noreferrer" />;
            },
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
