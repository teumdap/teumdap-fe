"use client";

import { Loader2Icon } from "lucide-react";
import { type ComponentType, type SVGProps } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import CircleCheckFillIcon from "@/assets/icons/circle-check-fill.svg";
import ToastErrorIcon from "@/assets/icons/toast-error.svg";
import ToastWarningIcon from "@/assets/icons/toast-warning.svg";
import { cn } from "@/lib/utils";

/** @description 디자인 토스트 아이콘. 아이콘의 뚫린 모양 뒤에 흰 바탕을 깔아 어두운 배경에서도 보이게 한다 */
function ToastIcon({
  Icon,
  className,
}: {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  className: string;
}) {
  return (
    <span className="relative flex size-5.5 shrink-0 items-center justify-center">
      <span className="absolute inset-1/4 rounded-full bg-inverse-foreground" />
      <Icon className={cn("relative size-full", className)} />
    </span>
  );
}

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="system"
      className="group"
      icons={{
        success: <ToastIcon Icon={CircleCheckFillIcon} className="text-brand" />,
        error: <ToastIcon Icon={ToastErrorIcon} className="text-destructive" />,
        warning: <ToastIcon Icon={ToastWarningIcon} className="text-cautionary" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--surface-inverse-primary)",
          "--normal-text": "var(--foreground-inverse-primary)",
          "--normal-border": "var(--surface-inverse-primary)",
          "--border-radius": "var(--toast-radius)",
          "--width": "var(--toast-width)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "font-sans gap-2! px-4! py-1.5! backdrop-blur-[3px]",
          icon: "size-5.5! m-0!",
          title: "px-0.5 py-1 text-body-md! font-normal! break-keep opacity-88",
          // 글자 버튼은 32px이지만 눌리는 영역은 위아래로 늘려 44px을 맞춘다.
          actionButton:
            "relative h-8! rounded-sm! bg-transparent! px-2! text-label-sm! font-medium! text-brand! after:absolute after:-inset-y-1.5 after:inset-x-0",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
