"use client";

import Image from "next/image";
import { useEffect } from "react";
import ShareIosIcon from "@/assets/icons/share-ios.svg";
import SquarePlusIcon from "@/assets/icons/square-plus.svg";
import logoSymbol from "@/assets/images/logo-symbol.svg";
import { FirstResponsePrompt } from "@/features/notification/components/first-response-prompt";
import { GuideSheet } from "@/features/notification/components/guide-sheet";
import {
  type InstallPromptEvent,
  useNotificationGuideStore,
} from "@/features/notification/hooks/use-notification-guide-store";
import { useNotificationSetting } from "@/features/notification/hooks/use-notification-setting";
import {
  type GuideSheet as GuideSheetState,
  getNextGuideSheet,
  readInstallEnvironment,
} from "@/features/notification/lib/install-environment";
import { getNotificationPermission } from "@/features/notification/lib/web-push";
import { NOTIFICATION_MESSAGES } from "@/features/notification/notification-messages";
import { UI_MESSAGES } from "@/lib/ui-messages";
import { cn } from "@/lib/utils";

const MESSAGES = NOTIFICATION_MESSAGES.guide;
const FIRST_LAUNCH_GUIDE_KEY = "teumdap:standalone-notification-guide";
const STEP_KEYS = [
  <ShareIosIcon key="share" className="size-5 text-brand" />,
  <SquarePlusIcon key="plus" className="size-5 text-brand" />,
  <span key="add" className="text-label-md font-semibold text-brand">
    {MESSAGES.addSteps.addKey}
  </span>,
];

function AddStepsContent() {
  return (
    <ol className="flex flex-col gap-2.5 pt-2 pb-1">
      {MESSAGES.addSteps.steps.map((step, index) => (
        <li key={step.strong} className="flex items-center gap-2.5">
          <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-label-md font-semibold text-brand">
            {index + 1}
          </span>
          <span className="min-w-0 flex-1 text-body-lg">
            {step.before}
            <strong className="font-bold">{step.strong}</strong>
            {step.after}
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-muted">
            {STEP_KEYS[index]}
          </span>
        </li>
      ))}
    </ol>
  );
}

// shortcut: 앱 아이콘 디자인이 없어 로고 심볼로 대신한다, 아이콘 PNG를 받으면 교체.
function AppIcon({ className }: { className: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center border border-line-subtle bg-background",
        className,
      )}
    >
      <Image src={logoSymbol} alt="" className="h-3/5 w-auto" />
    </span>
  );
}

function OpenAppContent() {
  const placeholders = [0, 1, 3];
  return (
    <div className="flex flex-col gap-2.5 pt-2 pb-1">
      <div
        aria-hidden="true"
        className="flex items-center justify-center gap-8 rounded-lg bg-muted py-3"
      >
        {[0, 1, 2, 3].map((slot) =>
          placeholders.includes(slot) ? (
            <span key={slot} className="flex flex-col items-center gap-1">
              <span className="size-10.5 rounded-lg bg-secondary" />
              <span className="text-caption-lg text-foreground-secondary">
                {MESSAGES.openApp.app}
              </span>
            </span>
          ) : (
            <span key={slot} className="flex flex-col items-center gap-1">
              <AppIcon className="size-10.5 rounded-lg" />
              <span className="text-caption-lg font-medium">{UI_MESSAGES.serviceName}</span>
            </span>
          ),
        )}
      </div>
      <p className="text-caption-lg text-foreground-tertiary">{MESSAGES.openApp.note}</p>
    </div>
  );
}

function EnableContent() {
  return (
    <div className="flex flex-col gap-2.5 pb-1">
      <p className="text-body-md text-foreground-secondary">{MESSAGES.enable.description}</p>
      <div aria-hidden="true" className="flex flex-col items-center rounded-lg bg-muted px-3 py-4">
        <div className="flex w-full gap-2.5 rounded-lg border border-line-subtle bg-background p-3">
          <AppIcon className="size-9 rounded-md" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex justify-between gap-2">
              <span className="text-label-md font-semibold">{MESSAGES.enable.previewTitle}</span>
              <span className="text-caption-sm text-foreground-tertiary">
                {MESSAGES.enable.previewTime}
              </span>
            </div>
            <span className="text-caption-lg text-foreground-secondary">
              {MESSAGES.enable.previewBody}
            </span>
          </div>
        </div>
        <span className="h-2 w-[calc(100%-2.5rem)] rounded-b-md bg-background opacity-70" />
      </div>
    </div>
  );
}

function DeniedContent({ paths }: { paths: readonly string[] }) {
  return (
    <div className="flex flex-col gap-3 pb-1">
      <p className="text-body-md text-foreground-secondary">{MESSAGES.denied.description}</p>
      <ul className="flex flex-col gap-3 rounded-sm bg-muted p-3 text-left text-label-md">
        {paths.map((path) => (
          <li
            key={path}
            className={paths.length > 1 ? "ml-4 list-disc whitespace-pre-line" : undefined}
          >
            {path}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** @description 앱 추가·알림 안내 시트와 첫 응답 권유 모달. 로그인 화면 묶음에 한 번 둔다 */
export function NotificationGuide() {
  return (
    <>
      <GuideSheets />
      <FirstResponsePrompt />
    </>
  );
}

function GuideSheets() {
  const { sheet, history, openSheet, goNext, goPrevious, close, setInstallPrompt } =
    useNotificationGuideStore();
  const { notificationQuery, isSaving, saveNotificationEnabled } = useNotificationSetting();
  const notificationEnabled = notificationQuery.data;

  useEffect(() => {
    function handleInstallPrompt(event: Event) {
      // 브라우저 기본 설치 배너 대신 "앱으로 추가하기"에서 띄운다.
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    }
    function handleInstalled() {
      setInstallPrompt(null);
    }
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [setInstallPrompt]);

  useEffect(() => {
    // iOS는 홈 화면 앱을 처음 열었을 때 알림 켜기 안내(3/3)로 이어진다.
    if (notificationEnabled !== false) return;
    const environment = readInstallEnvironment();
    if (!environment.isStandalone || environment.platform !== "ios") return;
    if (getNotificationPermission() !== "default") return;
    try {
      if (localStorage.getItem(FIRST_LAUNCH_GUIDE_KEY)) return;
      localStorage.setItem(FIRST_LAUNCH_GUIDE_KEY, "shown");
    } catch {
      return;
    }
    openSheet({ kind: "enable", progress: { step: 3, total: 3 } });
  }, [notificationEnabled, openSheet]);

  if (!sheet) return null;

  async function handleEnableNotifications() {
    if (getNotificationPermission() === "unsupported") {
      close();
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      await saveNotificationEnabled(true);
      close();
    } else if (permission === "denied") {
      openSheet({ kind: "denied", platform: readInstallEnvironment().platform });
    } else close();
  }

  const previousAction =
    history.length > 0 ? { label: MESSAGES.previous, onClick: goPrevious } : undefined;
  const nextAction = (current: GuideSheetState) => ({
    label: MESSAGES.next,
    onClick: () => goNext(getNextGuideSheet(current)),
  });

  switch (sheet.kind) {
    case "add-steps":
      return (
        <GuideSheet
          title={MESSAGES.addSteps.title}
          progress={{ step: 1, total: sheet.total }}
          primaryAction={nextAction(sheet)}
          onClose={close}
        >
          <AddStepsContent />
        </GuideSheet>
      );
    case "open-app":
      return (
        <GuideSheet
          title={MESSAGES.openApp.title}
          progress={{ step: sheet.step, total: sheet.total }}
          primaryAction={nextAction(sheet)}
          secondaryAction={previousAction}
          onClose={close}
        >
          <OpenAppContent />
        </GuideSheet>
      );
    case "enable":
      return (
        <GuideSheet
          title={MESSAGES.enable.title}
          progress={sheet.progress}
          primaryAction={{
            label: MESSAGES.enable.submit,
            disabled: isSaving,
            onClick: () => void handleEnableNotifications(),
          }}
          secondaryAction={previousAction}
          onClose={close}
        >
          <EnableContent />
        </GuideSheet>
      );
    case "denied":
      return (
        <GuideSheet
          title={MESSAGES.denied.title}
          align="center"
          primaryAction={{ label: MESSAGES.confirm, onClick: close }}
          onClose={close}
        >
          <DeniedContent
            paths={sheet.platform === "ios" ? MESSAGES.denied.ios : MESSAGES.denied.android}
          />
        </GuideSheet>
      );
    case "in-app-browser":
      return (
        <GuideSheet
          title={MESSAGES.inAppBrowser.title}
          align="center"
          primaryAction={{ label: MESSAGES.confirm, onClick: close }}
          onClose={close}
        >
          <p className="pb-1 text-body-md whitespace-pre-line text-foreground-secondary">
            {MESSAGES.inAppBrowser.description}
          </p>
        </GuideSheet>
      );
  }
}
