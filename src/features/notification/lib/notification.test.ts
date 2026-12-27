import { expect, test } from "bun:test";
import {
  formatNotificationTime,
  getNotificationCopy,
  getNotificationDestination,
  type Notification,
  parseNotificationPage,
} from "./notification";

const base: Notification = {
  notificationId: 1,
  type: "NEW_SURVEY_RESPONSE",
  surveyId: 3,
  surveyTitle: "투자 경험이 있는 대학생",
  responseId: 7,
  reportId: 11,
  daysUntilExpiry: 3,
  createdAt: "2026-12-27T10:00:00+09:00",
  readAt: null,
};

test("종류별 문구, 모르는 종류는 코드 그대로", () => {
  expect(getNotificationCopy(base)).toEqual({
    title: "새 응답이 도착했어요",
    body: "‘투자 경험이 있는 대학생’ 설문에 응답 1건이 들어왔어요.",
  });
  expect(getNotificationCopy({ ...base, type: "SIGNUP_BONUS_EXPIRING" }).body).toBe(
    "남은 혜택 시간이 3일 뒤에 사라져요.",
  );
  expect(getNotificationCopy({ ...base, type: "REPORT_REJECTED" }).body).toBe("신고가 반려됐어요.");
  expect(getNotificationCopy({ ...base, type: "NEW_SERVER_TYPE" })).toEqual({
    title: "NEW_SERVER_TYPE",
    body: "",
  });
});

test("종류별 이동 경로, 필요한 id가 없으면 이동하지 않음", () => {
  expect(getNotificationDestination(base)).toBe("/my-survey/3/responses");
  expect(getNotificationDestination({ ...base, type: "SURVEY_GOAL_REACHED" })).toBe("/my-survey");
  expect(getNotificationDestination({ ...base, type: "RESPONSE_RECLAIMED" })).toBe(
    "/my-survey/reclaims/11",
  );
  expect(getNotificationDestination({ ...base, type: "REPORT_CANCELED" })).toBe(
    "/my-survey/3/responses/7/report",
  );
  expect(getNotificationDestination({ ...base, type: "SIGNUP_BONUS_EXPIRING" })).toBe(
    "/my-page/help-time",
  );
  expect(
    getNotificationDestination({ ...base, type: "REPORT_ACCEPTED", responseId: null }),
  ).toBeNull();
  expect(getNotificationDestination({ ...base, type: "NEW_SERVER_TYPE" })).toBeNull();
});

test("한국 시간 기준 상대 시간 표기", () => {
  const now = new Date("2026-12-27T10:00:00+09:00").getTime();
  const at = (iso: string) => formatNotificationTime(iso, now);
  expect(at("2026-12-27T09:59:01+09:00")).toBe("방금 전");
  expect(at("2026-12-27T09:59:00+09:00")).toBe("1분 전");
  expect(at("2026-12-27T09:00:01+09:00")).toBe("59분 전");
  expect(at("2026-12-26T10:00:01+09:00")).toBe("23시간 전");
  expect(at("2026-12-26T09:00:00+09:00")).toBe("어제");
  expect(at("2026-12-25T23:59:00+09:00")).toBe("12월 25일");
  expect(at("2025-12-30T12:00:00+09:00")).toBe("2025년 12월 30일");
  // UTC로는 같은 날이어도 한국 날짜 기준으로 어제
  const earlyMorning = new Date("2026-12-27T00:30:00+09:00").getTime();
  expect(formatNotificationTime("2026-12-26T00:00:00+09:00", earlyMorning)).toBe("어제");
});

test("목록 파싱, 필수 값 누락은 오류", () => {
  const response = { data: { content: [base], pageInfo: { hasNext: true, nextCursor: "1" } } };
  const page = parseNotificationPage(
    response as unknown as Parameters<typeof parseNotificationPage>[0],
  );
  expect(page.content[0]?.notificationId).toBe(1);
  const broken = { data: { content: [{ ...base, createdAt: undefined }] } };
  expect(() =>
    parseNotificationPage(broken as unknown as Parameters<typeof parseNotificationPage>[0]),
  ).toThrow();
});
