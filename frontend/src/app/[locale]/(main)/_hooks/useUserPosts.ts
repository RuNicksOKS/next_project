import { useCallback, useEffect, useRef, useState } from "react";
import { fetchUserPosts, type Post } from "@/api/posts";

/**
 * 기능적 설명: 회원의 게시글 목록을 페이지 단위로 불러오고 이어서 더 불러오는 커스텀 훅.
 * 코드적 해석: 유저코드가 정해지면 첫 페이지를 불러온다. loadMore는 다음 페이지를 불러와 목록 뒤에 붙이고,
 * reload는 목록을 비우고 첫 페이지부터 다시 불러온다. 요청마다 번호를 매겨, 늦게 도착한 이전 요청의 응답은 무시한다.
 *
 * @param userCode 게시글을 조회할 회원의 유저코드
 * @returns posts(불러온 게시글), hasNext(다음 페이지 유무), isLoading(요청 중 여부), hasError(실패 여부), loadMore, reload
 */
export function useUserPosts(userCode: string) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const pageRef = useRef(0);
  const requestIdRef = useRef(0);

  /**
   * 기능적 설명: 지정한 페이지를 서버에서 가져와 목록에 반영한다.
   * 코드적 해석: 요청 번호를 올려 이전 요청을 무효화하고, 응답이 오면 가장 최근 요청일 때만 반영한다.
   * 1페이지면 목록을 교체하고 아니면 뒤에 이어 붙이며, 실패하면 오류 표시를 켠다. 화면 상태는 응답을 받은 뒤에만 바꾼다.
   *
   * @param page 불러올 페이지 번호
   */
  const fetchPage = useCallback(async (page: number) => {
    const requestId = ++requestIdRef.current;
    const result = await fetchUserPosts(userCode, page);
    if (requestId !== requestIdRef.current) return;

    if (result.status === "success") {
      pageRef.current = page;
      setPosts((current) => (page === 1 ? result.posts : [...current, ...result.posts]));
      setHasNext(result.hasNext);
    } else {
      setHasError(true);
    }
    setIsLoading(false);
  }, [userCode]);

  /**
   * 기능적 설명: 사용자의 동작(더 보기, 다시 시도, 작성 후 새로고침)으로 페이지를 불러온다.
   * 코드적 해석: 요청 중 표시를 켜고 이전 오류를 지운 뒤 해당 페이지를 가져온다.
   *
   * @param page 불러올 페이지 번호
   */
  const loadPage = useCallback((page: number) => {
    setIsLoading(true);
    setHasError(false);
    return fetchPage(page);
  }, [fetchPage]);

  // 처음 표시될 때와 회원이 바뀔 때 첫 페이지를 불러온다. 요청 중 표시는 처음부터 켜져 있다.
  useEffect(() => {
    /**
     * 기능적 설명: 첫 페이지를 불러온다.
     * 코드적 해석: 페이지 불러오기 함수를 1페이지로 실행한다. 화면 상태는 응답을 받은 뒤에 바뀐다.
     */
    async function loadFirstPage() {
      await fetchPage(1);
    }

    loadFirstPage();
  }, [fetchPage]);

  /**
   * 기능적 설명: 다음 페이지를 불러온다.
   * 코드적 해석: 마지막으로 불러온 페이지 다음 번호를 요청한다.
   */
  const loadMore = useCallback(() => loadPage(pageRef.current + 1), [loadPage]);

  /**
   * 기능적 설명: 첫 페이지부터 다시 불러온다. 게시글을 새로 작성한 뒤에 사용한다.
   * 코드적 해석: 1페이지를 요청해 목록을 교체한다.
   */
  const reload = useCallback(() => loadPage(1), [loadPage]);

  return { posts, hasNext, isLoading, hasError, loadMore, reload };
}
