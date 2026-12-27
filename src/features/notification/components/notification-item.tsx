import UnreadDotIcon from "@/assets/icons/unread-dot.svg";
import {
  formatNotificationTime,
  getNotificationCopy,
  type Notification,
} from "@/features/notification/lib/notification";
import { NOTIFICATION_MESSAGES as MESSAGES } from "@/features/notification/notification-messages";
import { cn } from "@/lib/utils";

export function NotificationItem({
  notification,
  now,
  onOpenNotification,
}: {
  notification: Notification;
  now: number;
  onOpenNotification: (notification: Notification) => void;
}) {
  const isUnread = !notification.readAt;
  const copy = getNotificationCopy(notification);
  return (
    <button
      type="button"
      onClick={() => onOpenNotification(notification)}
      className="flex w-full gap-2 px-5 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted"
    >
      <span className="h-5.5 w-2 shrink-0 text-brand">
        {isUnread && (
          <>
            <UnreadDotIcon />
            <span className="sr-only">{MESSAGES.unread}</span>
          </>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 wrap-break-word">
        <span
          className={cn(
            "text-label-lg",
            isUnread ? "font-medium text-foreground" : "text-foreground-secondary",
          )}
        >
          {copy.title}
        </span>
        {copy.body && (
          <span
            className={cn(
              "text-body-sm",
              isUnread ? "text-foreground-secondary" : "text-foreground-tertiary",
            )}
          >
            {copy.body}
          </span>
        )}
        <time
          dateTime={notification.createdAt}
          className="text-caption-lg text-foreground-quaternary"
        >
          {formatNotificationTime(notification.createdAt, now)}
        </time>
      </span>
    </button>
  );
}
