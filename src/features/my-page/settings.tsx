"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppHeader } from "@/components/common/app-header";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useSettings } from "@/features/my-page/hooks/use-settings";
import { SETTINGS_MESSAGES as MESSAGES } from "@/features/my-page/settings-messages";
import { cn } from "@/lib/utils";

type AccountConfirm = "logout" | "withdraw" | null;

const SETTING_ROW_CLASS =
  "flex min-h-control-lg w-full items-center p-3 text-left text-label-lg focus-visible:outline-2 focus-visible:outline-ring disabled:text-disabled-foreground";

export function Settings() {
  const router = useRouter();
  const [openConfirm, setOpenConfirm] = useState<AccountConfirm>(null);
  const {
    isAccountActionPending,
    handleLogout,
    handleLogoutError,
    handleWithdraw,
    handleWithdrawError,
  } = useSettings();
  function handleConfirmOpenChange(open: boolean) {
    if (!open) setOpenConfirm(null);
  }
  return (
    <>
      <AppHeader title={MESSAGES.title} back={{ onBack: () => router.back() }} />
      <div className="px-page-inset pt-2 pb-10">
        <button
          type="button"
          className={cn(SETTING_ROW_CLASS, "border-b border-line-subtle")}
          onClick={() => setOpenConfirm("logout")}
          disabled={isAccountActionPending}
        >
          {MESSAGES.logout}
        </button>
        <button
          type="button"
          className={SETTING_ROW_CLASS}
          onClick={() => setOpenConfirm("withdraw")}
          disabled={isAccountActionPending}
        >
          {MESSAGES.withdraw}
        </button>
      </div>
      <ConfirmDialog
        open={openConfirm === "logout"}
        onOpenChange={handleConfirmOpenChange}
        title={MESSAGES.logoutConfirmTitle}
        description={MESSAGES.logoutConfirmDescription}
        confirmLabel={MESSAGES.logout}
        cancelLabel={MESSAGES.cancelLogout}
        onConfirm={handleLogout}
        onConfirmError={handleLogoutError}
      />
      <ConfirmDialog
        open={openConfirm === "withdraw"}
        onOpenChange={handleConfirmOpenChange}
        title={MESSAGES.withdrawConfirmTitle}
        description={
          <ul>
            {MESSAGES.withdrawNotices.map((notice) => (
              <li key={notice}>· {notice}</li>
            ))}
          </ul>
        }
        confirmLabel={MESSAGES.withdraw}
        cancelLabel={MESSAGES.cancelWithdraw}
        tone="negative"
        onConfirm={handleWithdraw}
        onConfirmError={handleWithdrawError}
      />
    </>
  );
}
