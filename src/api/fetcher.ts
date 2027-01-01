import { serverAvailability } from "@/lib/server-availability";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
// 생성 코드(auth.ts)가 이 파일을 import하므로 순환을 피해 경로를 직접 둔다
const REFRESH_PATH = "/api/v1/auth/refresh";
const UNKNOWN_ERROR_CODE = "UNKNOWN_ERROR";
const SERVER_UNAVAILABLE_CODE = "SERVER_UNAVAILABLE";
// shortcut: 공개된 상태 확인 주소가 없어 인증 없는 회원 조회의 401로 서버 응답 여부를 본다, 서버가 상태 확인 주소를 열면 교체
const AVAILABILITY_CHECK_PATH = "/api/v1/users/me";
// 서버 재시작 중 nginx가 주는 응답. CORS 헤더가 없으면 브라우저에서는 TypeError로 온다
const GATEWAY_ERROR_STATUSES = new Set([502, 503, 504]);

type ErrorBody = { error?: { code?: string } } | null;

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: unknown,
  ) {
    super((data as ErrorBody)?.error?.code ?? UNKNOWN_ERROR_CODE);
  }
}

// 브라우저 메모리에만 둔다. 서버에서 공유되면 다른 사용자 요청에 섞이므로 저장하지 않는다
/** @description 서버 배포·재시작으로 응답을 받지 못한 요청. 화면은 점검 안내로 처리한다 */
export class ServerUnavailableError extends Error {
  constructor() {
    super(SERVER_UNAVAILABLE_CODE);
  }
}

let accessToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;
let availabilityCheckInFlight: Promise<boolean> | null = null;

export function setAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  accessToken = token;
}

/** @description 토큰 값을 노출하지 않고 브라우저 세션 복구 필요 여부를 확인한다. */
export function hasAccessToken() {
  return typeof window !== "undefined" && accessToken !== null;
}

function toConnectionError(error: unknown) {
  // 사용자 인터넷이 끊긴 경우와 취소된 요청(AbortError)은 서버 점검으로 보지 않는다
  const isServerUnreachable =
    error instanceof TypeError && !(typeof navigator !== "undefined" && navigator.onLine === false);
  if (!isServerUnreachable) return error;
  serverAvailability.markUnavailable();
  return new ServerUnavailableError();
}

async function request(url: string, options?: RequestInit) {
  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options?.headers,
    },
  }).catch((error: unknown) => {
    throw toConnectionError(error);
  });
  if (GATEWAY_ERROR_STATUSES.has(response.status)) {
    serverAvailability.markUnavailable();
    throw new ServerUnavailableError();
  }
  serverAvailability.markAvailable();
  return response;
}

/** @description 서버가 다시 응답하는지 확인한다. 여러 곳에서 불러도 한 번만 요청한다 */
export function checkServerAvailability(): Promise<boolean> {
  availabilityCheckInFlight ??= fetch(`${BASE_URL}${AVAILABILITY_CHECK_PATH}`, {
    credentials: "omit",
    cache: "no-store",
  })
    .then((response) => {
      const isAvailable = !GATEWAY_ERROR_STATUSES.has(response.status);
      if (isAvailable) serverAvailability.markAvailable();
      return isAvailable;
    })
    .catch(() => false)
    .finally(() => {
      availabilityCheckInFlight = null;
    });
  return availabilityCheckInFlight;
}

/**
 * refresh 쿠키로 access token을 다시 받는다. 동시에 여러 401이 와도 한 번만 호출.
 * 서버에 닿지 못하면 세션을 끊지 않고 연결 오류를 그대로 던진다.
 */
export function refreshAccessToken(): Promise<boolean> {
  refreshInFlight ??= request(REFRESH_PATH, { method: "POST" })
    .then(async (response) => {
      const body = response.ok ? await response.json().catch(() => null) : null;
      const token: unknown = body?.data?.accessToken;
      setAccessToken(typeof token === "string" ? token : null);
      return typeof token === "string";
    })
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

/** Orval mutator. 응답 본문(BaseResponse)을 돌려주고, 실패 응답은 error.code를 담은 ApiError로 던진다 */
export async function fetcher<ResponseBody>(
  url: string,
  options?: RequestInit,
): Promise<ResponseBody> {
  let response = await request(url, options);
  if (response.status === 401 && url !== REFRESH_PATH && (await refreshAccessToken())) {
    response = await request(url, options);
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok || body?.success === false) throw new ApiError(response.status, body);
  return body as ResponseBody;
}
