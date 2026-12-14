import { useCallback, useEffect, useRef, useState } from "react";
import { fetchUserProfile, type ProfileSummaryResult, type UserProfileSummary } from "../_services/posts";

/**
 * 기능적 설명: 회원의 프로필 요약(게시글, 팔로워, 팔로잉 수 등)을 불러오고 다시 불러올 수 있게 하는 커스텀 훅.
 * 코드적 해석: 유저코드가 정해지면 요약을 조회해 결과를 보관한다. reload는 같은 회원을 다시 조회해 값을 갱신한다.
 * 요청마다 번호를 매겨, 늦게 도착한 이전 요청의 응답은 무시한다. 다시 불러오는 동안에는 이전 값을 그대로 보여준다.
 *
 * @param userCode 요약을 조회할 회원의 유저코드
 * @returns result(조회 결과. 처음 불러오는 중이면 null), summary(성공한 경우의 요약), reload, setSummary(팔로우 직후처럼 값을 직접 갱신할 때 사용)
 */
export function useProfileSummary(userCode: string) {
  const [result, setResult] = useState<ProfileSummaryResult | null>(null);
  const requestIdRef = useRef(0);

  /**
   * 기능적 설명: 프로필 요약을 조회해 결과를 반영한다.
   * 코드적 해석: 요청 번호를 올려 이전 요청을 무효화하고, 가장 최근 요청의 응답만 결과로 저장한다.
   */
  const reload = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const next = await fetchUserProfile(userCode);
    if (requestId === requestIdRef.current) setResult(next);
  }, [userCode]);

  // 처음 표시될 때와 회원이 바뀔 때 요약을 불러온다.
  useEffect(() => {
    reload();
  }, [reload]);

  /**
   * 기능적 설명: 요약 값을 서버 조회 없이 직접 바꾼다.
   * 코드적 해석: 조회에 성공한 상태일 때만 전달받은 값으로 요약을 교체한다.
   *
   * @param summary 새 요약
   */
  const setSummary = useCallback((summary: UserProfileSummary) => {
    setResult({ status: "success", summary });
  }, []);

  return {
    result,
    summary: result?.status === "success" ? result.summary : null,
    reload,
    setSummary,
  };
}
