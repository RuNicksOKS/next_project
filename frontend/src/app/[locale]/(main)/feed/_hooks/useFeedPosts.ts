import { useCallback, useEffect, useRef, useState } from "react";
import type { Post } from "@/api/posts";
import { fetchFeed } from "../_services/feed";

/**
 * 기능적 설명: 게시판 게시글을 페이지 단위로 불러오고 이어서 더 불러오는 커스텀 훅.
 * 코드적 해석: 처음 표시될 때 첫 페이지를 불러온다. loadMore는 마지막으로 성공한 페이지의 다음 페이지를 불러와 목록 뒤에 붙이고
 * (실패했다면 같은 페이지를 다시 시도), 요청마다 번호를 매겨 늦게 도착한 이전 요청의 응답은 무시한다.
 * 응답이 비로그인(401)이면 isAnonymous를 켜 화면이 로그인 화면으로 이동하게 한다.
 *
 * 게시글을 새로 작성한 뒤에는 reload로 첫 페이지부터 다시 불러온다.
 *
 * @returns posts(불러온 게시글), hasNext(다음 페이지 유무), isLoading(요청 중 여부), hasError(실패 여부), isAnonymous(비로그인 여부), loadMore, reload
 */
export function useFeedPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const pageRef = useRef(0);
  const requestIdRef = useRef(0);

  /**
   * 기능적 설명: 지정한 페이지를 서버에서 가져와 목록에 반영한다.
   * 코드적 해석: 요청 번호를 올려 이전 요청을 무효화하고, 응답이 오면 가장 최근 요청일 때만 반영한다.
   * 화면 상태는 응답을 받은 뒤에만 바꾼다.
   *
   * @param page 불러올 페이지 번호
   */
  const fetchPage = useCallback(async (page: number) => {
    const requestId = ++requestIdRef.current;
    const result = await fetchFeed(page);
    if (requestId !== requestIdRef.current) return;

    if (result.status === "success") {
      pageRef.current = page;
      setPosts((current) => (page === 1 ? result.posts : [...current, ...result.posts]));
      setHasNext(result.hasNext);
    } else if (result.status === "anonymous") {
      setIsAnonymous(true);
    } else {
      setHasError(true);
    }
    setIsLoading(false);
  }, []);

  // 처음 표시될 때 첫 페이지를 불러온다. 요청 중 표시는 처음부터 켜져 있다.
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
   * 기능적 설명: 더 보기나 다시 시도를 눌렀을 때 다음 페이지를 불러온다.
   * 코드적 해석: 요청 중 표시를 켜고 이전 오류를 지운 뒤, 마지막으로 성공한 페이지의 다음 번호를 요청한다.
   */
  const loadMore = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    return fetchPage(pageRef.current + 1);
  }, [fetchPage]);

  /**
   * 기능적 설명: 게시판을 첫 페이지부터 다시 불러온다. 게시글을 새로 작성한 뒤에 사용한다.
   * 코드적 해석: 요청 중 표시를 켜고 이전 오류를 지운 뒤 1페이지를 요청해 목록을 교체한다.
   */
  const reload = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    return fetchPage(1);
  }, [fetchPage]);

  return { posts, hasNext, isLoading, hasError, isAnonymous, loadMore, reload };
}
