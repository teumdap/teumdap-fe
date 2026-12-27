import { z } from "zod";
import {
  type BaseResponseCursorSliceResponseNotificationResponse,
  NotificationResponseType,
} from "@/api/generated/models";
import { NOTIFICATION_MESSAGES } from "@/features/notification/notification-messages";
import { ROUTES } from "@/lib/routes";

const MESSAGES = NOTIFICATION_MESSAGES;
const KOREA_OFFSET_MS = 9 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const notificationSchema = z.object({
  notificationId: z.number().int().positive(),
  // 새 종류가 생겨도 목록이 깨지지 않게 문자열로 받고 표시에서 처리한다.
  type: z.string().min(1),
  surveyId: z.number().int().positive().nullish(),
  surveyTitle: z.string().nullish(),
  responseId: z.number().int().positive().nullish(),
  reportId: z.number().int().positive().nullish(),
  daysUntilExpiry: z.number().int().nullish(),
  createdAt: z.iso.datetime({ offset: true }),
  readAt: z.iso.datetime({ offset: true }).nullish(),
});
const notificationPageSchema = z.object({
  content: z.array(notificationSchema),
  pageInfo: z.object({ hasNext: z.boolean(), nextCursor: z.string().nullish() }),
});

export function parseNotificationPage(
  response: BaseResponseCursorSliceResponseNotificationResponse,
) {
  const result = notificationPageSchema.safeParse(response?.data);
  if (!result.success) throw new Error("UNKNOWN_ERROR");
  return result.data;
}

/** @description 알림 종류별 제목·본문. 모르는 종류는 코드를 그대로 보여 준다(서버 값이 기준) */
export function getNotificationCopy(notification: Notification) {
  const surveyTitle = notification.surveyTitle ?? "";
  switch (notification.type) {
    case NotificationResponseType.NEW_SURVEY_RESPONSE: {
      const copy = MESSAGES.types.NEW_SURVEY_RESPONSE;
      return { title: copy.title, body: copy.body(surveyTitle) };
    }
    case NotificationResponseType.SIGNUP_BONUS_EXPIRING: {
      const copy = MESSAGES.types.SIGNUP_BONUS_EXPIRING;
      return { title: copy.title, body: copy.body(notification.daysUntilExpiry ?? 0) };
    }
    case NotificationResponseType.SURVEY_GOAL_REACHED:
    case NotificationResponseType.RESPONSE_RECLAIMED:
    case NotificationResponseType.REPORT_ACCEPTED:
    case NotificationResponseType.REPORT_REJECTED:
    case NotificationResponseType.REPORT_CANCELED: {
      const copy = MESSAGES.types[notification.type];
      return { title: copy.title, body: copy.body() };
    }
    default:
      return { title: notification.type, body: "" };
  }
}

/** @description 알림을 눌렀을 때 갈 화면. 필요한 id가 없거나 모르는 종류면 이동하지 않는다 */
export function getNotificationDestination(notification: Notification): string | null {
  const { surveyId, responseId, reportId } = notification;
  switch (notification.type) {
    case NotificationResponseType.NEW_SURVEY_RESPONSE:
      return surveyId ? ROUTES.receivedResponses(surveyId) : null;
    case NotificationResponseType.SURVEY_GOAL_REACHED:
      return ROUTES.mySurvey;
    case NotificationResponseType.RESPONSE_RECLAIMED:
      return reportId ? ROUTES.reclaimDetail(reportId) : null;
    case NotificationResponseType.REPORT_ACCEPTED:
    case NotificationResponseType.REPORT_REJECTED:
    case NotificationResponseType.REPORT_CANCELED:
      return surveyId && responseId ? ROUTES.reportDetail(surveyId, responseId) : null;
    case NotificationResponseType.SIGNUP_BONUS_EXPIRING:
      return ROUTES.helpTime;
    default:
      return null;
  }
}

function toKoreaDate(time: number) {
  const date = new Date(time + KOREA_OFFSET_MS);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

function koreaDayNumber(time: number) {
  return Math.floor((time + KOREA_OFFSET_MS) / DAY_MS);
}

/** @description 한국 시간 기준 상대 시간. 한국은 서머타임이 없어 고정 +9시간으로 계산한다 */
export function formatNotificationTime(createdAt: string, now: number) {
  const created = new Date(createdAt).getTime();
  const elapsed = Math.max(0, now - created);
  if (elapsed < MINUTE_MS) return MESSAGES.time.justNow;
  if (elapsed < HOUR_MS) return MESSAGES.time.minutesAgo(Math.floor(elapsed / MINUTE_MS));
  if (elapsed < DAY_MS) return MESSAGES.time.hoursAgo(Math.floor(elapsed / HOUR_MS));
  if (koreaDayNumber(now) - koreaDayNumber(created) === 1) return MESSAGES.time.yesterday;
  const createdDate = toKoreaDate(created);
  return createdDate.year === toKoreaDate(now).year
    ? MESSAGES.time.sameYear(createdDate.month, createdDate.day)
    : MESSAGES.time.otherYear(createdDate.year, createdDate.month, createdDate.day);
}

export type Notification = z.infer<typeof notificationSchema>;
