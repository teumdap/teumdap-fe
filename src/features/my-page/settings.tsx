"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppHeader } from "@/components/common/app-header";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/features/my-page/hooks/use-settings";
import { SETTINGS_MESSAGES as MESSAGES } from "@/features/my-page/settings-messages";

export function Settings() {
  const router = useRouter();
  const [isLogoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const { isLoggingOut, handleLogout, handleLogoutError } = useSettings();
  return (
    <>
      <AppHeader title={MESSAGES.title} back={{ onBack: () => router.back() }} />
      <div className="px-page-inset pt-2 pb-10">
        <Button
          variant="ghost"
          size="lg"
          fullWidth
          className="justify-start rounded-none border-0 px-3 text-label-lg font-normal"
          onClick={() => setLogoutConfirmOpen(true)}
          disabled={isLoggingOut}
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
