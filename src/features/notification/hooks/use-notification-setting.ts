"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getMeQueryKey,
  useMe,
  useUpdateNotificationSettings,
} from "@/api/generated/endpoints/user/user";
import { type BaseResponseCurrentUserResponse } from "@/api/generated/models";
import { parseNotificationEnabled } from "@/features/my-page/lib/notification-settings";
import { MY_PAGE_MESSAGES } from "@/features/my-page/my-page-messages";

/** @description 서버 알림 설정(알림 받기) 조회·저장. 마이페이지와 설정 화면이 같이 쓴다 */
export function useNotificationSetting() {
  const queryClient = useQueryClient();
  const notificationQuery = useMe<boolean, Error>({ query: { select: parseNotificationEnabled } });
  const updateNotifications = useUpdateNotificationSettings<Error>({ mutation: { retry: false } });

  async function saveNotificationEnabled(notificationEnabled: boolean) {
    try {
      const response = await updateNotifications.mutateAsync({ data: { notificationEnabled } });
      const savedNotificationEnabled = parseNotificationEnabled(response);
      await queryClient.cancelQueries({ queryKey: getMeQueryKey() });
      queryClient.setQueryData<BaseResponseCurrentUserResponse>(getMeQueryKey(), (current) =>
        current?.data
          ? { ...current, data: { ...current.data, notificationEnabled: savedNotificationEnabled } }
          : current,
      );
      return savedNotificationEnabled;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : MY_PAGE_MESSAGES.unknownError);
      return null;
    }
  }

  return {
    notificationQuery,
    isSaving: updateNotifications.isPending,
    saveNotificationEnabled,
  };
}
