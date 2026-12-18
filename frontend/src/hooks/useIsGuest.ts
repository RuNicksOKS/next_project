import { useEffect, useState } from "react";
import { fetchSession } from "@/api/session";

/**
 * 기능적 설명: 현재 방문자가 게스트인지 알려주는 커스텀 훅. 게스트에게 숨길 화면 요소를 정할 때 사용한다.
 * 코드적 해석: 처음 표시될 때 로그인 상태를 조회해 게스트 여부를 저장한다. 조회에 실패하면 게스트가 아닌 것으로 처리한다.
 * 응답이 오기 전에 화면을 벗어나면 결과를 무시한다.
 *
 * @returns 게스트면 true, 아니면 false, 확인 중이면 null
 */
export function useIsGuest(): boolean | null {
  const [isGuest, setIsGuest] = useState<boolean | null>(null);

  useEffect(() => {
    let isActive = true;

    /**
     * 기능적 설명: 로그인 상태를 조회해 게스트 여부를 저장한다.
     * 코드적 해석: 화면이 아직 유지 중일 때만 결과를 반영한다.
     */
    async function loadSession() {
      const session = await fetchSession();
      if (isActive) setIsGuest(session.status === "guest");
    }

    loadSession();

    return () => {
      isActive = false;
    };
  }, []);

  return isGuest;
}
