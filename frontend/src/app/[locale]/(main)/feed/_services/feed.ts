import type { Post } from "@/api/posts";

export type FeedResult =
  | { status: "success"; posts: Post[]; hasNext: boolean }
  | { status: "anonymous" }
  | { status: "error" };

/**
 * 기능적 설명: 게시판에 표시할 게시글을 최신순으로 한 페이지 조회한다.
 * 코드적 해석: 로그인 세션 쿠키와 함께 페이지 번호를 쿼리로 붙여 캐시 없이 호출한다.
 * 응답 상태 401은 anonymous, 그 외 실패나 연결 오류는 error로 변환하고, 성공하면 게시글 목록과 다음 페이지 유무를 돌려준다.
 * 서버가 전체 공개 글, 본인 글, 팔로우하는 회원의 팔로워 공개 글만 내려준다.
 *
 * @param page 1부터 시작하는 페이지 번호
 * @returns 조회 결과
 */
export async function fetchFeed(page: number): Promise<FeedResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/feed/?page=${page}`, {
      credentials: "include",
      cache: "no-store",
    });

    if (response.status === 401) return { status: "anonymous" };
    if (!response.ok) return { status: "error" };

    const data = await response.json();
    return { status: "success", posts: data.posts, hasNext: data.has_next };
  } catch {
    return { status: "error" };
  }
}
