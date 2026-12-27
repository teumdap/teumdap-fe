import { Drawer } from "@base-ui/react/drawer";
import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type GuideAction = { label: string; onClick: () => void; disabled?: boolean };

/** @description 앱 추가·알림 안내용 하단 시트. 단계 표시("1/3"), 본문, 이전·주 버튼 */
export function GuideSheet({
  title,
  progress,
  align = "start",
  children,
  primaryAction,
  secondaryAction,
  onClose,
}: {
  title: string;
  progress?: { step: number; total: number } | null;
  align?: "start" | "center";
  children?: ReactNode;
  primaryAction: GuideAction;
  secondaryAction?: GuideAction;
  onClose: () => void;
}) {
  return (
    <Drawer.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-overlay" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex min-w-app-min items-end justify-center">
          <Drawer.Popup className="flex max-h-[90dvh] w-full max-w-app translate-y-(--drawer-swipe-movement-y) flex-col gap-4 overflow-y-auto rounded-t-2xl bg-popover pt-2 pb-[max(env(safe-area-inset-bottom),1rem)] outline-none">
            <div
              aria-hidden="true"
              className="mx-auto h-1 w-9 shrink-0 rounded-full bg-secondary"
            />
            <div className={cn("flex flex-col gap-1", align === "center" && "text-center")}>
              <Drawer.Title className="px-4 py-2 text-title-md font-semibold">
                {progress && (
                  <span className="mr-2">
                    {progress.step}
                    <span className="text-foreground-quaternary">/{progress.total}</span>
                  </span>
                )}
                {title}
              </Drawer.Title>
              <div className="px-4">{children}</div>
            </div>
            <div className="flex gap-2 px-4">
              {secondaryAction && (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-27 shrink-0 rounded-md"
                  onClick={secondaryAction.onClick}
                >
                  {secondaryAction.label}
                </Button>
              )}
              <Button
                type="button"
                variant="inverse"
                className="flex-1 rounded-md"
                disabled={primaryAction.disabled}
                onClick={primaryAction.onClick}
              >
                {primaryAction.label}
              </Button>
            </div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
