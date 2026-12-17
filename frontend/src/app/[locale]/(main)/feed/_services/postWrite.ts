import { fetchSession } from "@/api/session";
import type { Post, PostVisibility } from "@/api/posts";

// 화면에 표시할 게시글 작성, 수정 오류 종류 (번역 파일의 feed.compose.errors 항목 이름)
export type PostFormError =
  | "emptyPost"
  | "contentTooLong"
  | "tooManyImages"
  | "tooLarge"
  | "totalTooLarge"
  | "invalidImage"
  | "tooMany"
  | "notFound"
  | "failed";

// 게시글 작성, 수정 결과
export type SavePostResult =
  | { status: "success"; post: Post }
  | { status: "anonymous" }
  | { status: "error"; error: PostFormError };

// 게시글 삭제 결과
export type DeletePostResult =
  | { status: "success" }
  | { status: "anonymous" }
  | { status: "error"; error: PostFormError };

// 서버의 허용 값과 같은 값 (backend의 apps/feed/posts/serializers.py)
export const MAX_CONTENT_LENGTH = 2000;
export const MAX_IMAGE_COUNT = 10;
const MAX_FILE_SIZE = 15 * 1024 * 1024;
// 한 번에 올리는 새 사진의 합계 상한
const MAX_TOTAL_SIZE = 30 * 1024 * 1024;

// 서버의 오류 코드를 화면에 표시할 오류 종류로 바꾸는 표
const POST_ERROR_BY_CODE: Record<string, PostFormError> = {
  empty_post: "emptyPost",
  content_too_long: "contentTooLong",
  too_many_images: "tooManyImages",
  file_too_large: "tooLarge",
  total_too_large: "totalTooLarge",
  invalid_image: "invalidImage",
  not_found: "notFound",
};

/**
 * 기능적 설명: 게시글 작성 전에 서버로 보내지 않고도 알 수 있는 오류를 화면에서 먼저 검사한다.
 * 코드적 해석: 저장이 끝났을 때의 사진 개수(수정이면 남기는 기존 사진과 새 사진의 합)로, 글과 사진이 모두 없는지,
 * 글이 너무 긴지, 사진이 너무 많은지, 새 사진의 용량이 큰지 차례로 확인해 첫 번째 오류를 반환한다.
 *
 * @param content 입력한 글
 * @param keptImageCount 남기는 기존 사진 개수 (새 글이면 0)
 * @param files 새로 선택한 사진 파일들
 * @returns 오류 종류. 문제가 없으면 null
 */
export function validatePostInput(content: string, keptImageCount: number, files: File[]): PostFormError | null {
  const trimmed = content.trim();
  const imageCount = keptImageCount + files.length;

  if (!trimmed && imageCount === 0) return "emptyPost";
  if (trimmed.length > MAX_CONTENT_LENGTH) return "contentTooLong";
  if (imageCount > MAX_IMAGE_COUNT) return "tooManyImages";
  if (files.some((file) => file.size > MAX_FILE_SIZE)) return "tooLarge";
  const totalSize = files.reduce((total, file) => total + file.size, 0);
  if (totalSize > MAX_TOTAL_SIZE) return "totalTooLarge";
  return null;
}

/**
 * 기능적 설명: 글과 사진, 공개 범위로 게시글을 작성한다.
 * 코드적 해석: 세션을 조회해 최신 CSRF 토큰을 얻고(비로그인이나 조회 실패면 바로 결과 반환), 입력값을 폼 데이터에 담아 요청한다.
 * 응답 상태 401은 anonymous, 429는 tooMany, 성공이면 작성된 게시글을 돌려주고, 서버의 오류 코드는 화면용 오류 종류로 변환한다.
 *
 * @param content 글 (비어 있을 수 있음)
 * @param visibility 공개 범위
 * @param files 첨부할 사진 파일들 (비어 있을 수 있음)
 * @returns 작성 결과
 */
export async function createPost(content: string, visibility: PostVisibility, files: File[]): Promise<SavePostResult> {
  const session = await fetchSession();
  if (session.status === "anonymous") return { status: "anonymous" };
  if (session.status === "error") return { status: "error", error: "failed" };

  const body = new FormData();
  body.append("content", content);
  body.append("visibility", visibility);
  files.forEach((file) => body.append("images", file));

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/posts/`, {
      method: "POST",
      body,
      credentials: "include",
      headers: { "X-CSRFToken": session.csrfToken },
    });

    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 429) return { status: "error", error: "tooMany" };

    const data = await response.json();
    if (response.ok) return { status: "success", post: data.post };
    return { status: "error", error: POST_ERROR_BY_CODE[data.code] ?? "failed" };
  } catch {
    return { status: "error", error: "failed" };
  }
}

/**
 * 기능적 설명: 게시글 수정과 삭제가 함께 쓰는 요청 처리 함수.
 * 코드적 해석: 세션을 조회해 최신 CSRF 토큰을 얻고(비로그인이나 조회 실패면 바로 결과 반환), X-CSRFToken 헤더에 담아 요청한다.
 * 응답 상태 401은 anonymous, 429는 tooMany, 404(없거나 본인 글이 아님)는 notFound로 변환하고,
 * 성공이면 응답 본문을 돌려주며 서버의 오류 코드는 화면용 오류 종류로 변환한다.
 *
 * @param postId 대상 게시글 번호
 * @param method 수정은 PATCH, 삭제는 DELETE
 * @param body 수정 시 전송할 폼 데이터
 * @returns 성공이면 응답 본문, 실패면 결과 상태
 */
async function requestPostChange(
  postId: number,
  method: "PATCH" | "DELETE",
  body?: FormData,
): Promise<{ status: "success"; data: { post?: Post } } | { status: "anonymous" } | { status: "error"; error: PostFormError }> {
  const session = await fetchSession();
  if (session.status === "anonymous") return { status: "anonymous" };
  if (session.status === "error") return { status: "error", error: "failed" };

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/posts/${postId}/`, {
      method,
      body,
      credentials: "include",
      headers: { "X-CSRFToken": session.csrfToken },
    });

    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 429) return { status: "error", error: "tooMany" };

    const data = await response.json();
    if (response.ok) return { status: "success", data };
    return { status: "error", error: POST_ERROR_BY_CODE[data.code] ?? "failed" };
  } catch {
    return { status: "error", error: "failed" };
  }
}

/**
 * 기능적 설명: 본인 게시글의 글, 공개 범위, 사진을 수정한다.
 * 코드적 해석: 글과 공개 범위, 삭제할 기존 사진 번호들, 새로 추가할 사진 파일들을 폼 데이터에 담아 PATCH로 요청하고,
 * 성공하면 수정된 게시글을 돌려준다.
 *
 * @param postId 수정할 게시글 번호
 * @param content 글 (비어 있을 수 있음)
 * @param visibility 공개 범위
 * @param removeImageIds 삭제할 기존 사진의 번호들
 * @param files 새로 추가할 사진 파일들
 * @returns 수정 결과
 */
export async function updatePost(
  postId: number,
  content: string,
  visibility: PostVisibility,
  removeImageIds: number[],
  files: File[],
): Promise<SavePostResult> {
  const body = new FormData();
  body.append("content", content);
  body.append("visibility", visibility);
  removeImageIds.forEach((id) => body.append("remove_image_ids", String(id)));
  files.forEach((file) => body.append("images", file));

  const result = await requestPostChange(postId, "PATCH", body);
  if (result.status === "success" && result.data.post) {
    return { status: "success", post: result.data.post };
  }
  return result.status === "success" ? { status: "error", error: "failed" } : result;
}

/**
 * 기능적 설명: 본인 게시글을 삭제한다. 첨부 사진도 함께 삭제된다.
 * 코드적 해석: 공통 요청 함수에 DELETE 방식으로 요청을 위임하고, 성공 여부만 돌려준다.
 *
 * @param postId 삭제할 게시글 번호
 * @returns 삭제 결과
 */
export async function deletePost(postId: number): Promise<DeletePostResult> {
  const result = await requestPostChange(postId, "DELETE");
  return result.status === "success" ? { status: "success" } : result;
}
