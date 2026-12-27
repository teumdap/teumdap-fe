"use client";

import Link from "next/link";
import { useHasUnread } from "@/api/generated/endpoints/notification/notification";
import BellIcon from "@/assets/icons/bell.svg";
import { ROUTES } from "@/lib/routes";
import { UI_MESSAGES } from "@/lib/ui-messages";

/** @description 알림 목록으로 가는 버튼. 안 읽은 알림이 있으면 숫자 없이 점만 표시한다 */
export function NotificationBell() {
  const unreadQuery = useHasUnread({
    query: { select: (response) => response.data?.hasUnread === true },
  });
  const hasUnread = unreadQuery.data === true;
  return (
    <Link
      href={ROUTES.notifications}
      aria-label={hasUnread ? UI_MESSAGES.unreadNotifications : UI_MESSAGES.notifications}
      className="relative flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <BellIcon />
      {hasUnread && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-brand"
        />
      )}
    </Link>
  );
}
