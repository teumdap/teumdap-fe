import { afterEach, expect, test } from "bun:test";
import { GET } from "./route";

const KEYS = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
] as const;
const original = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));
afterEach(() => {
  for (const key of KEYS) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

test("설정이 없으면 서비스 워커를 내려주지 않는다", () => {
  for (const key of KEYS) delete process.env[key];
  expect(GET().status).toBe(404);
});

test("환경 변수 값으로 스크립트를 만들고 클릭 처리를 SDK보다 먼저 등록한다", async () => {
  for (const key of KEYS) process.env[key] = `test-${key}`;
  const response = GET();
  const script = await response.text();
  expect(response.headers.get("Content-Type")).toContain("application/javascript");
  expect(response.headers.get("Service-Worker-Allowed")).toBe("/");
  expect(script).toContain('"apiKey":"test-NEXT_PUBLIC_FIREBASE_API_KEY"');
  expect(script).toContain('"/notifications"');
  expect(script.indexOf("notificationclick")).toBeLessThan(script.indexOf("importScripts"));
});
