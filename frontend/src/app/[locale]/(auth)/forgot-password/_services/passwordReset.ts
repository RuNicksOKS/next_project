// 번호로 조회한 계정: 가린 이메일과 서버가 서명한 선택값
export type ResetAccount = {
  maskedEmail: string;
  selection: string;
};

export type LookupResult =
  | { status: "success"; accounts: ResetAccount[] }
  | { status: "tooMany" | "error" };

export type SendLinkResult = "success" | "invalidSelection" | "tooMany" | "error";

type LookupResponse = {
  accounts: { masked_email: string; selection: string }[];
};

/**
 * 기능적 설명: 비밀번호 찾기 API 호출에 공통으로 쓰는 요청 함수.
 * 코드적 해석: 환경 변수의 API 주소 뒤에 경로를 붙이고, 본문을 JSON 문자열로 바꿔 POST로 전송한다.
 *
 * @param path API 경로
 * @param body 요청 본문 객체
 * @returns fetch 응답
 */
function postJson(path: string, body: object): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

/**
 * 기능적 설명: 핸드폰 번호로 가입한 계정을 조회한다.
 * 코드적 해석: 국가와 번호를 서버에 보낸다. 429는 tooMany, 그 외 실패와 연결 오류는 error로 구분하고,
 * 성공하면 응답의 계정 목록을 화면에서 쓰는 필드 이름(maskedEmail)으로 변환해 돌려준다.
 *
 * @param country 국가 코드
 * @param phone 핸드폰 번호
 * @returns 조회 결과
 */
export async function lookupAccounts(country: string, phone: string): Promise<LookupResult> {
  try {
    const response = await postJson("/test/lookup_reset_accounts/", { country, phone });
    if (response.status === 429) return { status: "tooMany" };
    if (!response.ok) return { status: "error" };

    const data: LookupResponse = await response.json();
    const accounts = data.accounts.map((account) => ({
      maskedEmail: account.masked_email,
      selection: account.selection,
    }));
    return { status: "success", accounts };
  } catch {
    // 서버에 연결할 수 없거나 응답이 JSON이 아닌 경우
    return { status: "error" };
  }
}

/**
 * 기능적 설명: 비밀번호 재설정 링크 전송을 요청한다.
 * 코드적 해석: 이메일 또는 조회 시 받은 선택값을 서버에 보낸다. 성공은 success, 429는 tooMany로 변환하고,
 * 그 외 실패는 응답의 오류 코드가 invalid_selection이면 invalidSelection, 아니면 error로 변환한다.
 *
 * @param target 이메일 또는 선택값
 * @returns 전송 결과
 */
export async function requestResetLink(target: { email: string } | { selection: string }): Promise<SendLinkResult> {
  try {
    const response = await postJson("/test/request_password_reset/", target);
    if (response.ok) return "success";
    if (response.status === 429) return "tooMany";

    const data: { code?: string } = await response.json();
    return data.code === "invalid_selection" ? "invalidSelection" : "error";
  } catch {
    return "error";
  }
}
