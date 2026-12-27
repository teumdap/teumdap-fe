import { ApiError } from "@/api/fetcher";
import { CurrentUserResponseRole } from "@/api/generated/models/currentUserResponseRole";
import { CurrentUserResponseStatus } from "@/api/generated/models/currentUserResponseStatus";
import { type AuthState } from "@/lib/auth-session";

/** @description 화면 진입만 가른다. 실제 어드민 API 차단은 서버 역할 검사가 맡는다. */
export function canAccessAdmin(session: AuthState, role: string | undefined): boolean {
  return (
    session.kind === "member" &&
    session.status === CurrentUserResponseStatus.ACTIVE &&
    role === CurrentUserResponseRole.ADMIN
  );
}

/** @description 어드민 API의 403은 재시도로 풀리지 않는 권한 문제라 조회 실패와 구분한다. */
export function isAdminForbidden(error: unknown) {
  return error instanceof ApiError && error.status === 403;
}
