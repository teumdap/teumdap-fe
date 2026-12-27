import { describe, expect, test } from "bun:test";
import {
  detectInstallEnvironment,
  getAddAppStart,
  getEnableStart,
  getNextGuideSheet,
  type InstallEnvironment,
} from "./install-environment";

const UA = {
  iphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 Version/17.2 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.2 Safari/605.1.15",
  android:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36",
  kakao:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 KAKAOTALK 10.4.5",
  desktop:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
};
const env = (overrides: Partial<InstallEnvironment>): InstallEnvironment => ({
  platform: "android",
  isStandalone: false,
  isInAppBrowser: false,
  ...overrides,
});

describe("환경 판별", () => {
  test("기기와 홈 화면 앱 실행, 카카오톡 인앱 브라우저", () => {
    expect(detectInstallEnvironment({ userAgent: UA.iphone }, false).platform).toBe("ios");
    expect(
      detectInstallEnvironment({ userAgent: UA.ipad, maxTouchPoints: 5 }, false).platform,
    ).toBe("ios");
    expect(
      detectInstallEnvironment({ userAgent: UA.desktop, maxTouchPoints: 0 }, false).platform,
    ).toBe("other");
    expect(detectInstallEnvironment({ userAgent: UA.android }, false).platform).toBe("android");
    expect(
      detectInstallEnvironment({ userAgent: UA.iphone, standalone: true }, false).isStandalone,
    ).toBe(true);
    expect(detectInstallEnvironment({ userAgent: UA.android }, true).isStandalone).toBe(true);
    expect(detectInstallEnvironment({ userAgent: UA.kakao }, false).isInAppBrowser).toBe(true);
  });
});

describe("앱으로 추가하기", () => {
  const options = { canPromptInstall: false, notificationEnabled: false };
  test("인앱 브라우저, 이미 앱 실행 중, iOS·Android 안내", () => {
    expect(getAddAppStart(env({ isInAppBrowser: true }), options)).toEqual({
      kind: "sheet",
      sheet: { kind: "in-app-browser" },
    });
    expect(
      getAddAppStart(env({ isStandalone: true }), { ...options, notificationEnabled: true }),
    ).toEqual({
      kind: "already-installed",
    });
    expect(getAddAppStart(env({ isStandalone: true }), options)).toEqual({
      kind: "sheet",
      sheet: { kind: "enable", progress: null },
    });
    expect(
      getAddAppStart(env({ platform: "ios" }), { ...options, canPromptInstall: true }),
    ).toEqual({
      kind: "sheet",
      sheet: { kind: "add-steps", total: 3 },
    });
    expect(getAddAppStart(env({}), { ...options, canPromptInstall: true })).toEqual({
      kind: "install-prompt",
    });
    expect(getAddAppStart(env({}), options)).toEqual({
      kind: "sheet",
      sheet: { kind: "add-steps", total: 2 },
    });
  });
});

describe("알림 받기 켜기", () => {
  test("권한 상태와 환경별 시작", () => {
    expect(getEnableStart(env({ platform: "ios" }), "unsupported")).toEqual({
      kind: "sheet",
      sheet: { kind: "open-app", step: 1, total: 2 },
    });
    expect(getEnableStart(env({ platform: "ios", isStandalone: true }), "default")).toEqual({
      kind: "sheet",
      sheet: { kind: "enable", progress: null },
    });
    expect(getEnableStart(env({}), "denied")).toEqual({
      kind: "sheet",
      sheet: { kind: "denied", platform: "android" },
    });
    expect(getEnableStart(env({}), "granted")).toEqual({ kind: "save" });
    expect(getEnableStart(env({ isInAppBrowser: true }), "granted")).toEqual({
      kind: "sheet",
      sheet: { kind: "in-app-browser" },
    });
  });

  test("다음 단계", () => {
    expect(getNextGuideSheet({ kind: "add-steps", total: 3 })).toEqual({
      kind: "open-app",
      step: 2,
      total: 3,
    });
    expect(getNextGuideSheet({ kind: "open-app", step: 2, total: 3 })).toBeNull();
    expect(getNextGuideSheet({ kind: "add-steps", total: 2 })).toEqual({
      kind: "enable",
      progress: { step: 2, total: 2 },
    });
    expect(getNextGuideSheet({ kind: "open-app", step: 1, total: 2 })).toEqual({
      kind: "enable",
      progress: { step: 2, total: 2 },
    });
  });
});
