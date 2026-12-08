// 비밀번호 찾기 API 호출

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

// 코드적 해석: API 주소에 경로를 붙여 JSON 본문을 POST로 전송
// 기능적 설명: 비밀번호 찾기 API의 공통 요청
function postJson(path: string, body: object): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// 코드적 해석: 국가와 번호를 보내고 응답의 계정 목록을 화면용 이름으로 변환하며, 429는 tooMany로 구분
// 기능적 설명: 핸드폰 번호로 가입한 계정 조회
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

// 코드적 해석: 이메일 또는 선택값을 보내고 상태 코드와 오류 코드를 화면용 결과값으로 변환
// 기능적 설명: 비밀번호 재설정 링크 전송 요청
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
