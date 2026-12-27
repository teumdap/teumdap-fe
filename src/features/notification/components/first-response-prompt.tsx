"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useNotificationGuide } from "@/features/notification/hooks/use-notification-guide";
import { useNotificationGuideStore } from "@/features/notification/hooks/use-notification-guide-store";
import { readInstallEnvironment } from "@/features/notification/lib/install-environment";
import { NOTIFICATION_MESSAGES } from "@/features/notification/notification-messages";
import { ROUTES } from "@/lib/routes";

const MESSAGES = NOTIFICATION_MESSAGES.firstResponsePrompt;

/** @description 첫 응답 적립 직후 앱 추가 권유 모달. 이미 홈 화면 앱이면 띄우지 않는다 */
export function FirstResponsePrompt() {
  const router = useRouter();
  const isOpen = useNotificationGuideStore((state) => state.isFirstResponsePromptOpen);
  const closePrompt = useNotificationGuideStore((state) => state.closeFirstResponsePrompt);
  const { handleAddApp } = useNotificationGuide();
  const shouldPrompt = isOpen && !readInstallEnvironment().isStandalone;

  function handleAddAppFromPrompt() {
    closePrompt();
    router.push(ROUTES.myPage);
    void handleAddApp();
  }

  function handlePostponeAddApp() {
    closePrompt();
    toast(MESSAGES.laterNotice);
  }

  return (
    <AlertDialog open={shouldPrompt} onOpenChange={(open) => !open && closePrompt()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{MESSAGES.title}</AlertDialogTitle>
          <AlertDialogDescription className="whitespace-pre-line">
            {MESSAGES.descriptionBefore}
            <strong className="font-bold">{MESSAGES.descriptionStrong}</strong>
            {MESSAGES.descriptionAfter}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="grid-cols-1">
          <AlertDialogAction type="button" size="lg" onClick={handleAddAppFromPrompt}>
            {MESSAGES.addApp}
          </AlertDialogAction>
          <AlertDialogCancel variant="secondary" size="lg" onClick={handlePostponeAddApp}>
            {MESSAGES.later}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
