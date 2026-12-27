"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppHeader } from "@/components/common/app-header";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { SettingsSkeleton } from "@/features/my-page/components/my-page-skeletons";
import { NotificationToggleRow } from "@/features/my-page/components/notification-toggle-row";
import { useSettings } from "@/features/my-page/hooks/use-settings";
import { SETTINGS_MESSAGES as MESSAGES } from "@/features/my-page/settings-messages";
import { UI_MESSAGES } from "@/lib/ui-messages";

export function Settings() {
  const router = useRouter();
  const [isLogoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const {
    notificationQuery,
    isBusy,
    handleChangeNotificationEnabled,
    handleLogout,
    handleLogoutError,
  } = useSettings();
  return (
    <>
      <AppHeader title={MESSAGES.title} back={{ onBack: () => router.back() }} />
      <div className="px-page-inset pt-2 pb-10">
        {notificationQuery.isPending && <SettingsSkeleton />}
        {notificationQuery.isError && (
          <EmptyState
            title={MESSAGES.loadFailed}
            description={notificationQuery.error.message}
            action={{
              label: UI_MESSAGES.retry,
              onClick: () => notificationQuery.refetch(),
              disabled: notificationQuery.isFetching || isBusy,
            }}
          />
        )}
        {notificationQuery.isSuccess && (
          <NotificationToggleRow
            id="notification-enabled"
            label={MESSAGES.notifications}
            notificationEnabled={notificationQuery.data}
            disabled={isBusy}
            onChangeNotificationEnabled={handleChangeNotificationEnabled}
          />
        )}
        <Button
          variant="ghost"
          size="lg"
          fullWidth
          className="justify-start rounded-none border-0 px-3 text-label-lg font-normal"
          onClick={() => setLogoutConfirmOpen(true)}
          disabled={isBusy}
          aria-label={MESSAGES.logout}
        >
          {MESSAGES.logout}
        </Button>
      </div>
      <ConfirmDialog
        open={isLogoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title={MESSAGES.logoutConfirmTitle}
        description={MESSAGES.logoutConfirmDescription}
        confirmLabel={MESSAGES.logout}
        cancelLabel={MESSAGES.cancelLogout}
        onConfirm={handleLogout}
        onConfirmError={handleLogoutError}
      />
    </>
  );
}
