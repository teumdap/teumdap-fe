"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppHeader } from "@/components/common/app-header";
import { EmptyState } from "@/components/common/empty-state";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/features/notification/components/notification-item";
import {
  useMarkNotificationRead,
  useNotifications,
} from "@/features/notification/hooks/use-notifications";
import {
  getNotificationDestination,
  type Notification,
} from "@/features/notification/lib/notification";
import { NOTIFICATION_MESSAGES as MESSAGES } from "@/features/notification/notification-messages";
import { ROUTES } from "@/lib/routes";
import { UI_MESSAGES } from "@/lib/ui-messages";

function NotificationList() {
  const router = useRouter();
  const notificationsQuery = useNotifications();
  const markRead = useMarkNotificationRead();
  // 시간 표기는 목록을 연 시점 기준으로 계산한다.
  const [openedAt] = useState(() => Date.now());

  function handleOpenNotification(notification: Notification) {
    if (!notification.readAt) markRead.mutate({ notificationId: notification.notificationId });
    const destination = getNotificationDestination(notification);
    if (destination) router.push(destination);
  }

  if (notificationsQuery.isPending) return <LoadingSpinner label={MESSAGES.loading} />;
  if (notificationsQuery.isError)
    return (
      <EmptyState
        appearance="plain"
        title={UI_MESSAGES.emptyState.loadFailed.title}
        description={notificationsQuery.error.message}
        action={{ label: UI_MESSAGES.retry, onClick: () => void notificationsQuery.refetch() }}
      />
    );
  const { notifications, hasNextPage } = notificationsQuery.data;
  if (notifications.length === 0)
    return (
      <p className="flex flex-1 items-center justify-center p-page-inset text-body-md text-foreground-tertiary">
        {MESSAGES.empty}
      </p>
    );
  return (
    <>
      <ul
        aria-label={MESSAGES.listLabel}
        className="divide-y divide-line-subtle border-b border-line-subtle"
      >
        {notifications.map((notification) => (
          <li key={notification.notificationId}>
            <NotificationItem
              notification={notification}
              now={openedAt}
              onOpenNotification={handleOpenNotification}
            />
          </li>
        ))}
      </ul>
      {notificationsQuery.isFetchingNextPage && <LoadingSpinner label={MESSAGES.loading} />}
      {hasNextPage && !notificationsQuery.isFetchingNextPage && (
        <div className="p-page-inset">
          <Button
            variant="secondary"
            fullWidth
            disabled={notificationsQuery.isFetching}
            onClick={() => void notificationsQuery.fetchNextPage({ cancelRefetch: false })}
          >
            {notificationsQuery.isFetchNextPageError ? UI_MESSAGES.retry : MESSAGES.loadMore}
          </Button>
        </div>
      )}
    </>
  );
}

export function Notifications() {
  const router = useRouter();
  function handleBack() {
    // 시스템 알림으로 바로 들어오면 이전 화면이 없으므로 홈으로 보낸다.
    if (window.history.length > 1) router.back();
    else router.replace(ROUTES.home);
  }
  return (
    <div className="flex flex-1 flex-col pt-1">
      <AppHeader title={MESSAGES.title} back={{ onBack: handleBack }} />
      <NotificationList />
    </div>
  );
}
