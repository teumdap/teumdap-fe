import { Suspense } from "react";
import { AppShell } from "@/components/common/app-shell";
import { PageSkeleton } from "@/components/common/loading-skeleton";
import { TabBar } from "@/components/common/tab-bar";
import { WebPushSync } from "@/features/notification/web-push-sync";
import { UI_MESSAGES } from "@/lib/ui-messages";
import { AuthGate } from "@/providers/auth-gate";

export default function TabsLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<PageSkeleton label={UI_MESSAGES.checkingSession} className="min-h-dvh" />}>
      <AuthGate>
        <WebPushSync />
        <AppShell navigation={<TabBar />}>{children}</AppShell>
      </AuthGate>
    </Suspense>
  );
}
