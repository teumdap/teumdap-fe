"use client";

import { type Query, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useEffect, useState } from "react";
import { checkServerAvailability } from "@/api/fetcher";
import logo from "@/assets/images/logo.svg";
import { EmptyState } from "@/components/common/empty-state";
import { useServerAvailability } from "@/hooks/use-server-availability";
import { serverAvailability } from "@/lib/server-availability";
import { UI_MESSAGES } from "@/lib/ui-messages";

const RECOVERY_CHECK_INTERVAL_MS = 5000;

const isFailedQuery = (query: Query) => query.state.status === "error";

/**
 * @description 서버 배포·재시작으로 요청이 닿지 않는 동안 화면 전체를 덮는 점검 안내.
 * 아래 화면을 언마운트하지 않아 작성 중이던 입력이 복구 뒤에도 남는다.
 */
export function ServerUnavailableOverlay() {
  const queryClient = useQueryClient();
  const availability = useServerAvailability();

  useEffect(() => {
    // 상태가 바뀔 때만 불리므로 available이면 점검에서 막 복구된 것이다
    return serverAvailability.subscribe(() => {
      if (serverAvailability.getSnapshot() === "available") {
        void queryClient.invalidateQueries({ predicate: isFailedQuery });
      }
    });
  }, [queryClient]);

  return availability === "unavailable" ? <ServerUnavailableNotice /> : null;
}

function ServerUnavailableNotice() {
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    function checkWhenVisible() {
      if (document.visibilityState === "visible") void checkServerAvailability();
    }
    const timer = setInterval(checkWhenVisible, RECOVERY_CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", checkWhenVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", checkWhenVisible);
    };
  }, []);

  async function handleCheckServerNow() {
    setIsChecking(true);
    await checkServerAvailability();
    setIsChecking(false);
  }

  return (
    <div
      ref={(notice) => notice?.focus()}
      role="alertdialog"
      aria-modal="true"
      aria-label={UI_MESSAGES.serverUnavailable.title}
      tabIndex={-1}
      className="fixed inset-0 z-60 flex flex-col items-center justify-center gap-6 bg-background px-page-inset pb-safe-bottom break-keep whitespace-pre-line outline-none"
    >
      <Image src={logo} alt={UI_MESSAGES.serviceName} width={110} height={40} />
      <EmptyState
        appearance="plain"
        {...UI_MESSAGES.serverUnavailable}
        action={{ label: UI_MESSAGES.retry, onClick: handleCheckServerNow, disabled: isChecking }}
      />
    </div>
  );
}
