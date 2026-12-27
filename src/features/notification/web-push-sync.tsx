"use client";

import { useWebPushSync } from "@/features/notification/hooks/use-web-push";

/** @description 로그인한 화면 묶음에 한 번 두어 웹 푸시 등록 갱신과 포그라운드 수신을 맡는다 */
export function WebPushSync() {
  useWebPushSync();
  return null;
}
