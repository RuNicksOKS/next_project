import { fetchSession } from "@/api/session";
import type { PublicUser } from "@/api/posts";

export type UserProfileSummary = {
  user: PublicUser;
  post_count: number;
  follower_count: number;
  following_count: number;
  is_me: boolean;
  is_following: boolean;
};

export type FollowResult =
  | { status: "success"; isFollowing: boolean; followerCount: number }
  | { status: "anonymous" }
  | { status: "error" };

export type ProfileSummaryResult =
  | { status: "success"; summary: UserProfileSummary }
  | { status: "notFound" }
  | { status: "error" };

/**
 * 기능적 설명: 회원의 프로필 요약(공개 정보, 각종 수, 팔로우 여부)을 조회한다.
 * 코드적 해석: 로그인하지 않아도 조회할 수 있는 API를 캐시 없이 호출한다. 404는 notFound, 그 외 실패나 연결 오류는 error로 변환한다.
 *
 * @param userCode 조회할 회원의 유저코드
 * @returns 조회 결과
 */
export async function fetchUserProfile(userCode: string): Promise<ProfileSummaryResult> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/users/${userCode}/profile/`, {
      credentials: "include",
      cache: "no-store",
    });

    if (response.status === 404) return { status: "notFound" };
    if (!response.ok) return { status: "error" };

    const data = await response.json();
    return {
      status: "success",
      summary: {
        user: data.user,
        post_count: data.post_count,
        follower_count: data.follower_count,
        following_count: data.following_count,
        is_me: data.is_me,
        is_following: data.is_following,
      },
    };
  } catch {
    return { status: "error" };
  }
}

/**
 * 기능적 설명: 다른 회원을 팔로우하거나 언팔로우한다.
 * 코드적 해석: 세션을 조회해 최신 CSRF 토큰을 얻고(비로그인이나 조회 실패면 바로 결과 반환), X-CSRFToken 헤더에 담아
 * 팔로우는 POST, 언팔로우는 DELETE로 요청한다. 성공하면 변경된 팔로우 여부와 팔로워 수를 돌려준다.
 *
 * @param userCode 대상 회원의 유저코드
 * @param shouldFollow true면 팔로우, false면 언팔로우
 * @returns 처리 결과
 */
export async function setFollowing(userCode: string, shouldFollow: boolean): Promise<FollowResult> {
  const session = await fetchSession();
  if (session.status === "anonymous") return { status: "anonymous" };
  if (session.status === "error") return { status: "error" };

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test/users/${userCode}/follow/`, {
      method: shouldFollow ? "POST" : "DELETE",
      credentials: "include",
      headers: { "X-CSRFToken": session.csrfToken },
    });

    if (response.status === 401) return { status: "anonymous" };
    if (!response.ok) return { status: "error" };

    const data = await response.json();
    return { status: "success", isFollowing: data.is_following, followerCount: data.follower_count };
  } catch {
    return { status: "error" };
  }
}
