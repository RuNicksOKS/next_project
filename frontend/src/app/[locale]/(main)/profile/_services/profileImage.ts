import { fetchSession, type SessionUser } from "@/api/session";

// 화면에 표시할 오류 종류 (번역 파일의 profile.photo.errors 항목 이름)
export type ProfileImageError = "tooLarge" | "invalidImage" | "tooMany" | "failed";

export type ProfileImageResult =
  | { status: "success"; user: SessionUser }
  | { status: "anonymous" }
  | { status: "error"; error: ProfileImageError };

// 서버의 허용 용량과 같은 값 (backend의 apps/auth/profile/serializers.py)
const MAX_FILE_SIZE = 15 * 1024 * 1024;

/**
 * 기능적 설명: 프로필 사진 변경과 삭제가 함께 쓰는 요청 처리 함수.
 * 코드적 해석: 세션을 조회해 최신 CSRF 토큰을 얻고(비로그인이나 조회 실패면 바로 결과 반환), X-CSRFToken 헤더에 담아 요청한다.
 * 응답 상태 401은 anonymous, 429는 tooMany, 성공이면 갱신된 회원 정보를 돌려주고, 오류 코드에 따라 tooLarge, invalidImage, failed로 변환한다.
 *
 * @param method 변경은 POST, 삭제는 DELETE
 * @param body 변경 시 전송할 이미지 데이터
 * @returns 요청 결과
 */
async function requestProfileImage(method: "POST" | "DELETE", body?: FormData): Promise<ProfileImageResult> {
  const session = await fetchSession();
  if (session.status === "anonymous") return { status: "anonymous" };
  if (session.status === "error") return { status: "error", error: "failed" };

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/profile/image/`, {
      method,
      body,
      credentials: "include",
      headers: { "X-CSRFToken": session.csrfToken },
    });

    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 429) return { status: "error", error: "tooMany" };

    const data = await response.json();
    if (response.ok) return { status: "success", user: data.user };
    if (data.code === "file_too_large") return { status: "error", error: "tooLarge" };
    if (data.code === "invalid_image") return { status: "error", error: "invalidImage" };
    return { status: "error", error: "failed" };
  } catch {
    return { status: "error", error: "failed" };
  }
}

/**
 * 기능적 설명: 선택한 파일로 프로필 사진을 변경한다.
 * 코드적 해석: 파일 용량이 허용치를 넘으면 전송 없이 tooLarge 오류를 반환한다. 아니면 파일을 image 항목에 담은 폼 데이터로 POST 요청한다.
 *
 * @param file 업로드할 이미지 파일
 * @returns 변경 결과
 */
export async function uploadProfileImage(file: File): Promise<ProfileImageResult> {
  if (file.size > MAX_FILE_SIZE) return { status: "error", error: "tooLarge" };

  const body = new FormData();
  body.append("image", file);
  return requestProfileImage("POST", body);
}

/**
 * 기능적 설명: 프로필 사진을 삭제해 기본 이미지로 되돌린다.
 * 코드적 해석: 공통 요청 함수에 DELETE 방식으로 요청을 위임한다.
 *
 * @returns 삭제 결과
 */
export async function deleteProfileImage(): Promise<ProfileImageResult> {
  return requestProfileImage("DELETE");
}
