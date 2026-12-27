import { type FirebaseOptions } from "firebase/app";

/**
 * @description 환경 변수에서 Firebase 웹 설정을 읽는다. 값은 소스에 두지 않는다.
 * 하나라도 없으면 null을 돌려주고, 이때 웹 푸시는 켜지지 않는다.
 */
export function getFirebaseConfig(): FirebaseOptions | null {
  // NEXT_PUBLIC_ 값은 빌드 때 문자열로 바뀌므로 동적 키 접근 없이 하나씩 읽는다.
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  return Object.values(config).every(Boolean) ? config : null;
}

export function getVapidKey() {
  return process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || null;
}
