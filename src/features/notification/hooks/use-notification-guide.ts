"use client";

import { toast } from "sonner";
import { useNotificationGuideStore } from "@/features/notification/hooks/use-notification-guide-store";
import { useNotificationSetting } from "@/features/notification/hooks/use-notification-setting";
import {
  getAddAppStart,
  getEnableStart,
  readInstallEnvironment,
} from "@/features/notification/lib/install-environment";
import { getNotificationPermission } from "@/features/notification/lib/web-push";
import { NOTIFICATION_MESSAGES } from "@/features/notification/notification-messages";

const MESSAGES = NOTIFICATION_MESSAGES.guide;

/**
 * @description 앱 추가·알림 켜기 안내의 시작점. 시트 진행은 NotificationGuide가 맡는다.
 * 알림 설정은 브라우저 권한이 허용된 뒤에만 켜짐으로 저장한다.
 */
export function useNotificationGuide() {
  const { notificationQuery, isSaving, saveNotificationEnabled } = useNotificationSetting();
  const openSheet = useNotificationGuideStore((state) => state.openSheet);
  const installPrompt = useNotificationGuideStore((state) => state.installPrompt);
  const setInstallPrompt = useNotificationGuideStore((state) => state.setInstallPrompt);
  const notificationEnabled = notificationQuery.data === true;

  async function handleAddApp() {
    const start = getAddAppStart(readInstallEnvironment(), {
      canPromptInstall: installPrompt !== null,
      notificationEnabled,
    });
    if (start.kind === "already-installed") {
      toast(MESSAGES.alreadyInstalled);
      return;
    }
    if (start.kind === "sheet") {
      openSheet(start.sheet);
      return;
    }
    if (!installPrompt) return;
    // 설치 요청 이벤트는 한 번만 쓸 수 있다.
    setInstallPrompt(null);
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted" && !notificationEnabled)
      openSheet({ kind: "enable", progress: { step: 2, total: 2 } });
  }

  async function handleChangeNotificationEnabled(nextEnabled: boolean) {
    if (isSaving) return;
    if (!nextEnabled) {
      await saveNotificationEnabled(false);
      return;
    }
    const start = getEnableStart(readInstallEnvironment(), getNotificationPermission());
    if (start.kind === "save") await saveNotificationEnabled(true);
    else openSheet(start.sheet);
  }

  return {
    notificationQuery,
    notificationEnabled,
    isSaving,
    handleAddApp,
    handleChangeNotificationEnabled,
  };
}
