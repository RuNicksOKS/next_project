// 프로필 사진 변경, 삭제 API 호출
import { fetchSession, type SessionUser } from "@/services/session";

// 화면에 표시할 오류 종류 (번역 파일의 profile.photo.errors 항목 이름)
export type ProfileImageError = "tooLarge" | "invalidImage" | "tooMany" | "failed";

export type ProfileImageResult =
  | { status: "success"; user: SessionUser }
  | { status: "anonymous" }
  | { status: "error"; error: ProfileImageError };

// 서버의 허용 용량과 같은 값 (backend의 apps/auth/profile/serializers.py)
const MAX_FILE_SIZE = 15 * 1024 * 1024;

// 코드적 해석: 최신 CSRF 토큰을 조회해 X-CSRFToken 헤더로 요청하고, 응답 상태와 오류 코드를 화면용 결과로 변환
// 기능적 설명: 사진 변경과 삭제가 함께 쓰는 요청 처리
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

// 코드적 해석: 용량을 넘으면 전송 없이 오류를 반환하고, 아니면 multipart의 image 항목으로 전송
// 기능적 설명: 선택한 파일로 프로필 사진 변경
export async function uploadProfileImage(file: File): Promise<ProfileImageResult> {
  if (file.size > MAX_FILE_SIZE) return { status: "error", error: "tooLarge" };

  const body = new FormData();
  body.append("image", file);
  return requestProfileImage("POST", body);
}

// 코드적 해석: DELETE 요청 전송
// 기능적 설명: 프로필 사진을 삭제해 기본 이미지로 되돌림
export async function deleteProfileImage(): Promise<ProfileImageResult> {
  return requestProfileImage("DELETE");
}
