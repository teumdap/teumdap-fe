export type InstallPlatform = "ios" | "android" | "other";
export type InstallEnvironment = {
  platform: InstallPlatform;
  /** 홈 화면에 추가한 앱으로 실행 중인지 */
  isStandalone: boolean;
  /** 카카오톡 인앱 브라우저처럼 홈 화면 추가·알림이 안 될 수 있는 환경 */
  isInAppBrowser: boolean;
};
export type NotificationPermissionState = NotificationPermission | "unsupported";

type NavigatorLike = { userAgent: string; maxTouchPoints?: number; standalone?: boolean };

/** @description 브라우저 정보만으로 판별하는 순수 함수. 브라우저 객체는 호출하는 쪽에서 넘긴다 */
export function detectInstallEnvironment(
  browser: NavigatorLike,
  isStandaloneDisplay: boolean,
): InstallEnvironment {
  const { userAgent } = browser;
  // iPadOS 13+는 데스크톱 Safari처럼 보이므로 터치 지원으로 구분한다.
  const isIos =
    /iPhone|iPad|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && (browser.maxTouchPoints ?? 0) > 1);
  return {
    platform: isIos ? "ios" : /Android/.test(userAgent) ? "android" : "other",
    isStandalone: isStandaloneDisplay || browser.standalone === true,
    isInAppBrowser: /KAKAOTALK/i.test(userAgent),
  };
}

export function readInstallEnvironment(): InstallEnvironment {
  if (typeof window === "undefined")
    return { platform: "other", isStandalone: false, isInAppBrowser: false };
  return detectInstallEnvironment(
    navigator as Navigator & { standalone?: boolean },
    window.matchMedia("(display-mode: standalone)").matches,
  );
}

export type GuideSheet =
  | { kind: "add-steps"; total: 2 | 3 }
  | { kind: "open-app"; step: 1 | 2; total: 2 | 3 }
  | { kind: "enable"; progress: { step: 2 | 3; total: 2 | 3 } | null }
  | { kind: "denied"; platform: InstallPlatform }
  | { kind: "in-app-browser" };

export type AddAppStart =
  | { kind: "sheet"; sheet: GuideSheet }
  | { kind: "install-prompt" }
  | { kind: "already-installed" };

/** @description "앱으로 추가하기"를 눌렀을 때 시작할 안내 */
export function getAddAppStart(
  environment: InstallEnvironment,
  options: { canPromptInstall: boolean; notificationEnabled: boolean },
): AddAppStart {
  if (environment.isInAppBrowser) return { kind: "sheet", sheet: { kind: "in-app-browser" } };
  if (environment.isStandalone)
    return options.notificationEnabled
      ? { kind: "already-installed" }
      : { kind: "sheet", sheet: { kind: "enable", progress: null } };
  if (environment.platform !== "ios" && options.canPromptInstall) return { kind: "install-prompt" };
  return {
    kind: "sheet",
    sheet: { kind: "add-steps", total: environment.platform === "ios" ? 3 : 2 },
  };
}

export type EnableStart = { kind: "sheet"; sheet: GuideSheet } | { kind: "save" };

/** @description "알림 받기"를 켤 때 시작할 안내. 권한이 이미 허용돼 있으면 바로 저장한다 */
export function getEnableStart(
  environment: InstallEnvironment,
  permission: NotificationPermissionState,
): EnableStart {
  if (environment.isInAppBrowser) return { kind: "sheet", sheet: { kind: "in-app-browser" } };
  // iOS Safari 탭에서는 알림 권한을 요청할 수 없어 홈 화면 앱으로 열도록 안내한다.
  if (environment.platform === "ios" && !environment.isStandalone)
    return { kind: "sheet", sheet: { kind: "open-app", step: 1, total: 2 } };
  if (permission === "denied")
    return { kind: "sheet", sheet: { kind: "denied", platform: environment.platform } };
  if (permission === "granted") return { kind: "save" };
  return { kind: "sheet", sheet: { kind: "enable", progress: null } };
}

/** @description 안내 시트의 [다음]. null이면 시트를 닫는다 */
export function getNextGuideSheet(sheet: GuideSheet): GuideSheet | null {
  switch (sheet.kind) {
    case "add-steps":
      return sheet.total === 3
        ? { kind: "open-app", step: 2, total: 3 }
        : { kind: "enable", progress: { step: 2, total: 2 } };
    case "open-app":
      // 3단계 흐름은 홈 화면 앱을 처음 열 때 알림 켜기로 이어진다.
      return sheet.total === 2 ? { kind: "enable", progress: { step: 2, total: 2 } } : null;
    default:
      return null;
  }
}
