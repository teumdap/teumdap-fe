"use client";

import Link from "next/link";
import { useMe } from "@/api/generated/endpoints/user/user";
import ChevronRightIcon from "@/assets/icons/chevron-right.svg";
import { EmptyState } from "@/components/common/empty-state";
import { MyHelpTimeCard } from "@/features/my-page/components/my-help-time-card";
import { MyPageProfile } from "@/features/my-page/components/my-page-profile";
import { MyPageSkeleton } from "@/features/my-page/components/my-page-skeletons";
import { NotificationToggleRow } from "@/features/my-page/components/notification-toggle-row";
import { type MyPageSummary, parseMyPageSummary } from "@/features/my-page/lib/my-page-summary";
import { MY_PAGE_MESSAGES } from "@/features/my-page/my-page-messages";
import { useNotificationGuide } from "@/features/notification/hooks/use-notification-guide";
import { readInstallEnvironment } from "@/features/notification/lib/install-environment";
import { ROUTES } from "@/lib/routes";
import { getSupportMailHref } from "@/lib/support-mail";
import { UI_MESSAGES } from "@/lib/ui-messages";

export function MyPage() {
  const currentUserQuery = useMe<MyPageSummary, Error>({ query: { select: parseMyPageSummary } });
  const { notificationEnabled, isSaving, handleAddApp, handleChangeNotificationEnabled } =
    useNotificationGuide();
  const supportMailHref = getSupportMailHref();
  // AuthGate가 세션 확인 뒤 브라우저에서만 그리므로 렌더 중 실행 환경을 읽어도 서버 결과와 어긋나지 않는다
  const isRunningAsInstalledApp = readInstallEnvironment().isStandalone;
  return (
    <div className="flex flex-col gap-5 p-page-inset pb-10">
      {currentUserQuery.isPending && <MyPageSkeleton />}
      {currentUserQuery.isError && (
        <EmptyState
          title={MY_PAGE_MESSAGES.loadFailed}
          description={currentUserQuery.error.message}
          action={{
            label: UI_MESSAGES.retry,
            onClick: () => currentUserQuery.refetch(),
            disabled: currentUserQuery.isFetching,
          }}
        />
      )}
      {currentUserQuery.isSuccess && (
        <>
          <MyPageProfile nickname={currentUserQuery.data.nickname} />
          <MyHelpTimeCard helpTimeBalance={currentUserQuery.data.helpTimeBalance} />
          <div>
            {!isRunningAsInstalledApp && (
              <button
                type="button"
                onClick={() => void handleAddApp()}
                className="flex min-h-control-lg w-full flex-col gap-1 border-b border-line-subtle p-3 text-left focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="text-label-lg">{MY_PAGE_MESSAGES.addApp}</span>
                <span className="text-caption-lg text-foreground-tertiary">
                  {MY_PAGE_MESSAGES.addAppDescription}
                </span>
              </button>
            )}
            <NotificationToggleRow
              id="my-page-notification-enabled"
              label={MY_PAGE_MESSAGES.notifications}
              notificationEnabled={notificationEnabled}
              disabled={isSaving}
              onChangeNotificationEnabled={handleChangeNotificationEnabled}
            />
            <Link
              href={ROUTES.settings}
              className="flex min-h-control-lg items-center justify-between gap-3 border-b border-line-subtle p-3 text-label-lg focus-visible:outline-2 focus-visible:outline-ring"
            >
              {MY_PAGE_MESSAGES.settings}
              <ChevronRightIcon className="size-6 shrink-0 text-foreground-tertiary" />
            </Link>
            {supportMailHref && (
              <a
                href={supportMailHref}
                className="flex min-h-control-lg items-center p-3 text-label-lg focus-visible:outline-2 focus-visible:outline-ring"
              >
                {UI_MESSAGES.supportMail.label}
              </a>
            )}
          </div>
        </>
      )}
    </div>
  );
}
