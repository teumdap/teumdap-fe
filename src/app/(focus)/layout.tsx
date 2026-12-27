import { Suspense } from "react";
import { AppShell } from "@/components/common/app-shell";
import { PageSkeleton } from "@/components/common/loading-skeleton";
import { NotificationGuide } from "@/features/notification/notification-guide";
import { WebPushSync } from "@/features/notification/web-push-sync";
import { UI_MESSAGES } from "@/lib/ui-messages";
import { AuthGate } from "@/providers/auth-gate";

export default function FocusLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<PageSkeleton label={UI_MESSAGES.checkingSession} className="min-h-dvh" />}>
      <AuthGate>
        <WebPushSync />
        <NotificationGuide />
        <AppShell>{children}</AppShell>
      </AuthGate>
    </Suspense>
  );
}
