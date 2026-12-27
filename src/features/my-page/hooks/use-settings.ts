"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setAccessToken } from "@/api/fetcher";
import { useLogout } from "@/api/generated/endpoints/auth/auth";
import { MY_PAGE_MESSAGES } from "@/features/my-page/my-page-messages";
import { useNotificationGuide } from "@/features/notification/hooks/use-notification-guide";
import { readStoredFid, unregisterWebPush } from "@/features/notification/lib/web-push";
import { isUnauthorized } from "@/lib/auth-session";
import { ROUTES } from "@/lib/routes";

export function useSettings() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { notificationQuery, isSaving, handleChangeNotificationEnabled } = useNotificationGuide();
  const logout = useLogout<Error>();
  const isBusy = isSaving || logout.isPending;

  function handleLogoutError(error: unknown) {
    if (!isUnauthorized(error))
      toast.error(error instanceof Error ? error.message : MY_PAGE_MESSAGES.unknownError);
  }

  async function handleLogout() {
    if (isBusy) return;
    try {
      // 이 브라우저의 웹 푸시 등록도 함께 해제한다.
      const fid = readStoredFid();
      await logout.mutateAsync(fid ? { data: { fid } } : {});
    } catch (error) {
      handleLogoutError(error);
    } finally {
      void unregisterWebPush();
      setAccessToken(null);
      queryClient.clear();
      router.replace(ROUTES.login);
    }
  }

  return {
    notificationQuery,
    isBusy,
    isLoggingOut: logout.isPending,
    handleChangeNotificationEnabled,
    handleLogout,
    handleLogoutError,
  };
}
