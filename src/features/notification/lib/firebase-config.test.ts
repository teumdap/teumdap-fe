import { afterEach, expect, test } from "bun:test";
import { getFirebaseConfig, getVapidKey } from "./firebase-config";

const KEYS = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "NEXT_PUBLIC_FIREBASE_VAPID_KEY",
] as const;
const original = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));

function setEnv(values: Partial<Record<(typeof KEYS)[number], string>>) {
  for (const key of KEYS) {
    const value = values[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}
afterEach(() => setEnv(original as Record<(typeof KEYS)[number], string>));

const full = Object.fromEntries(KEYS.map((key) => [key, `test-${key}`]));

test("설정값이 모두 있으면 Firebase 설정을 만들고 하나라도 없으면 웹 푸시를 끈다", () => {
  setEnv(full);
  expect(getFirebaseConfig()).toMatchObject({ apiKey: "test-NEXT_PUBLIC_FIREBASE_API_KEY" });
  expect(getVapidKey()).toBe("test-NEXT_PUBLIC_FIREBASE_VAPID_KEY");
  setEnv({ ...full, NEXT_PUBLIC_FIREBASE_APP_ID: "" });
  expect(getFirebaseConfig()).toBeNull();
  setEnv({ ...full, NEXT_PUBLIC_FIREBASE_VAPID_KEY: undefined });
  expect(getVapidKey()).toBeNull();
});
