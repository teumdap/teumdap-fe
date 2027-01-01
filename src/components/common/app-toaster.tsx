"use client";

import { Toaster } from "@/components/ui/sonner";
import { useServerAvailability } from "@/hooks/use-server-availability";
import { UI_MESSAGES } from "@/lib/ui-messages";

/** @description safe-area·탭 바·하단 CTA 위에 표시하는 전역 토스트 */
function AppToaster() {
  const serverAvailability = useServerAvailability();
  const offset = {
    bottom: "var(--toast-bottom-offset)",
    left: "var(--toast-inset-inline)",
    right: "var(--toast-inset-inline)",
  };

  // 점검 중 요청 실패 토스트가 점검 화면 위에 쌓이지 않게 내린다. 내려가 있는 동안 띄운 토스트는 버려진다
  if (serverAvailability === "unavailable") return null;

  return (
    <Toaster
      position="bottom-center"
      offset={offset}
      mobileOffset={offset}
      containerAriaLabel={UI_MESSAGES.notifications}
    />
  );
}

export { AppToaster };
