// 여러 화면(프로필, 게시판)이 함께 쓰는 게시글 응답 타입과 회원별 게시글 목록 API 호출

// 게시글을 볼 수 있는 범위
export type PostVisibility = "public" | "followers";

// 다른 회원에게 보여도 되는 회원 정보
export type PublicUser = {
  id: number;
  user_code: string;
  nickname: string;
  // 프로필 사진의 전체 주소 (사진이 없으면 null)
  profile_image_url: string | null;
};

// 게시글에 첨부된 사진 (id는 수정할 때 삭제할 사진을 가리키는 데 사용)
export type PostImage = {
  id: number;
  url: string;
};

export type Post = {
  id: number;
  content: string;
  visibility: PostVisibility;
  // ISO 8601 형식의 작성 시각
  created_at: string;
  // 마지막으로 수정한 시각 (한 번도 수정하지 않았으면 null)
  edited_at: string | null;
  author: PublicUser;
  images: PostImage[];
};

export type UserPostsResult =
  | { status: "success"; posts: Post[]; hasNext: boolean }
  | { status: "error" };

/**
 * 기능적 설명: 회원의 게시글을 최신순으로 한 페이지 조회한다. 조회하는 사람에게 공개된 글만 내려온다.
 * 코드적 해석: 페이지 번호를 쿼리로 붙여 캐시 없이 호출하고, 성공하면 게시글 목록과 다음 페이지 유무를 돌려준다. 실패나 연결 오류는 error로 변환한다.
 *
 * @param userCode 게시글을 조회할 회원의 유저코드
 * @param page 1부터 시작하는 페이지 번호
 * @returns 조회 결과
 */
export async function fetchUserPosts(userCode: string, page: number): Promise<UserPostsResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/users/${userCode}/posts/?page=${page}`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return { status: "error" };

    const data = await response.json();
    return { status: "success", posts: data.posts, hasNext: data.has_next };
  } catch {
    return { status: "error" };
  }
}
