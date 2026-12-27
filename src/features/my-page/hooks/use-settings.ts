"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setAccessToken } from "@/api/fetcher";
import { useLogout } from "@/api/generated/endpoints/auth/auth";
import {
  getMeQueryKey,
  useMe,
  useUpdateNotificationSettings,
} from "@/api/generated/endpoints/user/user";
import { type BaseResponseCurrentUserResponse } from "@/api/generated/models";
import { parseNotificationEnabled } from "@/features/my-page/lib/notification-settings";
import { MY_PAGE_MESSAGES } from "@/features/my-page/my-page-messages";
import {
  getNotificationPermission,
  readStoredFid,
  unregisterWebPush,
} from "@/features/notification/lib/web-push";
import { NOTIFICATION_MESSAGES } from "@/features/notification/notification-messages";
import { isUnauthorized } from "@/lib/auth-session";
import { ROUTES } from "@/lib/routes";

export function useSettings() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const notificationQuery = useMe<boolean, Error>({ query: { select: parseNotificationEnabled } });
  const updateNotifications = useUpdateNotificationSettings<Error>();
  const logout = useLogout<Error>();
  const isBusy = updateNotifications.isPending || logout.isPending;

  async function handleChangeNotifications(notificationEnabled: boolean) {
    if (isBusy) return;
    try {
      // 권한 팝업은 사용자 동작 안에서 띄워야 하므로 서버 저장보다 먼저 묻는다.
      const permission =
        notificationEnabled && getNotificationPermission() === "default"
          ? await Notification.requestPermission()
          : getNotificationPermission();
      const response = await updateNotifications.mutateAsync({ data: { notificationEnabled } });
      const savedNotificationEnabled = parseNotificationEnabled(response);
      await queryClient.cancelQueries({ queryKey: getMeQueryKey() });
      queryClient.setQueryData<BaseResponseCurrentUserResponse>(getMeQueryKey(), (current) =>
        current?.data
          ? { ...current, data: { ...current.data, notificationEnabled: savedNotificationEnabled } }
          : current,
      );
      // 허용됐으면 설정 값이 바뀐 것을 보고 WebPushSync가 브라우저를 등록한다.
      if (savedNotificationEnabled && permission === "denied")
        toast(NOTIFICATION_MESSAGES.permissionDenied);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : MY_PAGE_MESSAGES.unknownError);
    }
  }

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
    handleChangeNotifications,
    handleLogout,
    handleLogoutError,
  };
}
