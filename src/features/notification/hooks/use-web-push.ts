"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  getFindPageInfiniteQueryKey,
  getHasUnreadQueryKey,
  useRegisterWebPush,
} from "@/api/generated/endpoints/notification/notification";
import { useMe } from "@/api/generated/endpoints/user/user";
import {
  getNotificationPermission,
  registerWebPush,
  subscribeForegroundPush,
} from "@/features/notification/lib/web-push";

/** @description 브라우저에서 받은 FID를 서버에 등록한다. mutateAsync는 렌더 사이에 같은 함수다 */
export function useWebPushRegistration() {
  return useRegisterWebPush<Error>({ mutation: { retry: 1 } }).mutateAsync;
}

/**
 * @description 로그인 후 앱 진입 시: 알림 설정이 켜져 있고 이미 권한을 허용한 브라우저만 조용히 등록을 갱신한다.
 * 처음 방문에 권한 팝업을 띄우지 않는다. 앱을 보고 있을 때 온 푸시는 알림 목록·안 읽음 점만 갱신한다.
 */
export function useWebPushSync() {
  const queryClient = useQueryClient();
  const registerFid = useWebPushRegistration();
  const notificationEnabledQuery = useMe<boolean>({
    query: { select: (response) => response.data?.notificationEnabled === true },
  });
  const notificationEnabled = notificationEnabledQuery.data === true;

  useEffect(() => {
    if (!notificationEnabled || getNotificationPermission() !== "granted") return;
    registerWebPush((fid) => registerFid({ data: { fid } })).catch(() => {
      // 등록 실패는 다음 진입 때 다시 시도한다. 알림 목록은 푸시 없이도 쓸 수 있다.
    });
  }, [notificationEnabled, registerFid]);

  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    void subscribeForegroundPush((payload) => {
      void queryClient.invalidateQueries({ queryKey: getHasUnreadQueryKey() });
      void queryClient.invalidateQueries({ queryKey: getFindPageInfiniteQueryKey() });
      if (payload.notification?.title) toast(payload.notification.title);
    }).then((stop) => {
      if (cancelled) stop();
      else unsubscribe = stop;
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [queryClient]);
}
