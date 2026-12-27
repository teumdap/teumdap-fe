"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setAccessToken } from "@/api/fetcher";
import { useLogout } from "@/api/generated/endpoints/auth/auth";
import { useWithdraw } from "@/api/generated/endpoints/user/user";
import { MY_PAGE_MESSAGES } from "@/features/my-page/my-page-messages";
import { readStoredFid, unregisterWebPush } from "@/features/notification/lib/web-push";
import { isUnauthorized } from "@/lib/auth-session";
import { ROUTES } from "@/lib/routes";

export function useSettings() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useLogout<Error>();
  const withdraw = useWithdraw<Error>({ mutation: { retry: false } });

  function clearSession() {
    void unregisterWebPush();
    setAccessToken(null);
    queryClient.clear();
    router.replace(ROUTES.login);
  }

  function handleLogoutError(error: unknown) {
    if (!isUnauthorized(error))
      toast.error(error instanceof Error ? error.message : MY_PAGE_MESSAGES.unknownError);
  }

  async function handleLogout() {
    if (logout.isPending) return;
    try {
      // 이 브라우저의 웹 푸시 등록도 함께 해제한다.
      const fid = readStoredFid();
      await logout.mutateAsync(fid ? { data: { fid } } : {});
    } catch (error) {
      handleLogoutError(error);
    } finally {
      clearSession();
    }
  }

  /** @description 실패하면 throw해서 확인 모달을 유지한다. 카카오 연결 해제 실패(502)는 같은 요청으로 다시 시도할 수 있다 */
  async function handleWithdraw() {
    // 서버가 이 계정의 웹 푸시 등록을 모두 지우므로 로그아웃과 달리 FID를 보내지 않는다.
    await withdraw.mutateAsync();
    clearSession();
  }

  function handleWithdrawError(error: unknown) {
    if (isUnauthorized(error)) {
      clearSession();
      return;
    }
    toast.error(error instanceof Error ? error.message : MY_PAGE_MESSAGES.unknownError);
  }

  return {
    isAccountActionPending: logout.isPending || withdraw.isPending,
    handleLogout,
    handleLogoutError,
    handleWithdraw,
    handleWithdrawError,
  };
}
