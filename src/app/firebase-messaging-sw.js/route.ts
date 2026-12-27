import { getFirebaseConfig } from "@/features/notification/lib/firebase-config";
import { ROUTES } from "@/lib/routes";

// 설치한 firebase 패키지 버전과 맞춘다.
const FIREBASE_SDK_VERSION = "13.5.1";

/**
 * @description FCM 서비스 워커 스크립트. 설정값을 정적 파일에 두지 않으려고 환경 변수로 만들어 내려준다.
 * 백그라운드 알림 표시는 서버가 보낸 webpush notification을 Firebase SDK가 띄운다.
 */
export function GET() {
  const config = getFirebaseConfig();
  if (!config) return new Response("", { status: 404 });
  const script = `
// SDK의 클릭 처리는 링크가 없으면 아무것도 하지 않고 다른 리스너를 막으므로 먼저 등록한다.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL(${JSON.stringify(ROUTES.notifications)}, self.location.origin).href;
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const sameOrigin = windows.find((client) => new URL(client.url).origin === self.location.origin);
    if (sameOrigin) {
      await sameOrigin.focus();
      return sameOrigin.navigate(target);
    }
    return self.clients.openWindow(target);
  })());
});
importScripts(
  "https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-messaging-compat.js",
);
firebase.initializeApp(${JSON.stringify(config)});
firebase.messaging();
`;
  return new Response(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Service-Worker-Allowed": "/",
      "Cache-Control": "no-cache",
    },
  });
}
