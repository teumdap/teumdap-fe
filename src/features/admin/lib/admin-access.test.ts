import { describe, expect, test } from "bun:test";
import { ApiError } from "@/api/fetcher";
import { CurrentUserResponseRole } from "@/api/generated/models/currentUserResponseRole";
import { CurrentUserResponseStatus } from "@/api/generated/models/currentUserResponseStatus";
import { canAccessAdmin, isAdminForbidden } from "@/features/admin/lib/admin-access";
import { type AuthState } from "@/lib/auth-session";

const sessions = [
  { kind: "guest" },
  { kind: "checking" },
  { kind: "error" },
  ...Object.values(CurrentUserResponseStatus).map((status) => ({
    kind: "member" as const,
    status,
  })),
] satisfies AuthState[];

describe("관리자 접근 정책", () => {
  test("활성 회원 중 ADMIN 역할만 허용한다", () => {
    for (const session of sessions) {
      expect(canAccessAdmin(session, CurrentUserResponseRole.ADMIN)).toBe(
        session.kind === "member" && session.status === CurrentUserResponseStatus.ACTIVE,
      );
    }
  });

  test("ADMIN이 아닌 역할이나 역할 없음은 모두 차단한다", () => {
    for (const role of [
      CurrentUserResponseRole.USER,
      CurrentUserResponseRole.BONUS_ISSUER,
      undefined,
    ]) {
      for (const session of sessions) expect(canAccessAdmin(session, role)).toBe(false);
    }
  });
});

test("어드민 API 403만 권한 없음으로 구분", () => {
  expect(isAdminForbidden(new ApiError(403, { error: { code: "FORBIDDEN" } }))).toBe(true);
  expect(isAdminForbidden(new ApiError(500, null))).toBe(false);
  expect(isAdminForbidden(new Error("FORBIDDEN"))).toBe(false);
});
