import { type MessagePayload, type Messaging } from "firebase/messaging";
import { getFirebaseConfig, getVapidKey } from "@/features/notification/lib/firebase-config";

const SERVICE_WORKER_PATH = "/firebase-messaging-sw.js";
const FID_STORAGE_KEY = "teumdap:web-push-fid";

let messagingPromise: Promise<Messaging | null> | null = null;

/** @description 브라우저가 웹 푸시를 지원하고 Firebase 설정이 있을 때만 Messaging을 만든다 */
function getWebPushMessaging() {
  messagingPromise ??= (async () => {
    const config = getFirebaseConfig();
    if (
      typeof window === "undefined" ||
      !config ||
      !getVapidKey() ||
      !("serviceWorker" in navigator) ||
      !("Notification" in window)
    )
      return null;
    // firebase 번들은 웹 푸시를 쓸 때만 불러온다.
    const [{ getApps, initializeApp }, { getMessaging, isSupported }] = await Promise.all([
      import("firebase/app"),
      import("firebase/messaging"),
    ]);
    if (!(await isSupported())) return null;
    return getMessaging(getApps()[0] ?? initializeApp(config));
  })();
  return messagingPromise;
}

export function readStoredFid() {
  try {
    return localStorage.getItem(FID_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeFid(fid: string | null) {
  try {
    if (fid) localStorage.setItem(FID_STORAGE_KEY, fid);
    else localStorage.removeItem(FID_STORAGE_KEY);
  } catch {
    // 저장소를 못 쓰면 로그아웃 때 등록 해제만 빠지고 서버가 무효 등록을 정리한다.
  }
}

export function getNotificationPermission(): NotificationPermission | "unsupported" {
  return typeof window !== "undefined" && "Notification" in window
    ? Notification.permission
    : "unsupported";
}

/**
 * @description 이 브라우저를 FCM에 등록한다. FID는 반환값이 아니라 onRegistered로 오고,
 * 바뀔 때마다 다시 오므로 받을 때마다 서버에 전달한다.
 */
export async function registerWebPush(onFidRegistered: (fid: string) => Promise<unknown>) {
  const messaging = await getWebPushMessaging();
  const vapidKey = getVapidKey();
  if (!messaging || !vapidKey || Notification.permission !== "granted") return false;
  const { onRegistered, register } = await import("firebase/messaging");
  const serviceWorkerRegistration = await navigator.serviceWorker.register(SERVICE_WORKER_PATH, {
    scope: "/",
  });
  onRegistered(messaging, (fid) => {
    storeFid(fid);
    void onFidRegistered(fid);
  });
  await register(messaging, { vapidKey, serviceWorkerRegistration });
  return true;
}

/** @description 로그아웃 때 이 브라우저의 등록을 지운다. 실패해도 로그아웃은 계속한다 */
export async function unregisterWebPush() {
  storeFid(null);
  try {
    const messaging = await getWebPushMessaging();
    if (!messaging) return;
    const { unregister } = await import("firebase/messaging");
    await unregister(messaging);
  } catch {
    // 서버 등록은 로그아웃 요청에서 이미 해제했다.
  }
}

/** @description 앱을 보고 있을 때 온 푸시. 이때는 시스템 알림이 뜨지 않는다 */
export async function subscribeForegroundPush(onPush: (payload: MessagePayload) => void) {
  const messaging = await getWebPushMessaging();
  if (!messaging) return () => {};
  const { onMessage } = await import("firebase/messaging");
  return onMessage(messaging, onPush);
}
