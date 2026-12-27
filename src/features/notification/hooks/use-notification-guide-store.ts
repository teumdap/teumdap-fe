import { create } from "zustand";
import { type GuideSheet } from "@/features/notification/lib/install-environment";

/** Android·데스크톱 Chrome이 주는 설치 요청 이벤트. 표준 타입에 없어 필요한 부분만 둔다 */
export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type NotificationGuideState = {
  sheet: GuideSheet | null;
  history: GuideSheet[];
  installPrompt: InstallPromptEvent | null;
  isFirstResponsePromptOpen: boolean;
  openSheet: (sheet: GuideSheet) => void;
  goNext: (sheet: GuideSheet | null) => void;
  goPrevious: () => void;
  close: () => void;
  setInstallPrompt: (installPrompt: InstallPromptEvent | null) => void;
  openFirstResponsePrompt: () => void;
  closeFirstResponsePrompt: () => void;
};

/** @description 마이페이지·설정·홈 화면 앱 첫 실행 등 여러 화면에서 같은 안내 시트를 열기 위한 상태 */
export const useNotificationGuideStore = create<NotificationGuideState>((set) => ({
  sheet: null,
  history: [],
  installPrompt: null,
  isFirstResponsePromptOpen: false,
  openSheet: (sheet) => set({ sheet, history: [] }),
  goNext: (nextSheet) =>
    set((state) =>
      nextSheet && state.sheet
        ? { sheet: nextSheet, history: [...state.history, state.sheet] }
        : { sheet: null, history: [] },
    ),
  goPrevious: () =>
    set((state) => ({
      sheet: state.history.at(-1) ?? null,
      history: state.history.slice(0, -1),
    })),
  close: () => set({ sheet: null, history: [] }),
  setInstallPrompt: (installPrompt) => set({ installPrompt }),
  openFirstResponsePrompt: () => set({ isFirstResponsePromptOpen: true }),
  closeFirstResponsePrompt: () => set({ isFirstResponsePromptOpen: false }),
}));
