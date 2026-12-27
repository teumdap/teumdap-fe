import { z } from "zod";
import {
  AdminReportListItemReason,
  type BaseResponseAdminReportDetailResponse,
  type BaseResponseAdminReportListResponse,
  ReportStatus,
} from "@/api/generated/models";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { REPORT_REASON_OPTIONS } from "@/features/my-survey/report-response-schema";
import dayjs from "@/lib/dayjs";

const MESSAGES = ADMIN_MESSAGES.reports;
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";
const PARSE_ERROR = "UNKNOWN_ERROR";

const reportListItemSchema = z.object({
  reportId: z.number().int().positive(),
  reportedAt: z.iso.datetime({ offset: true }),
  status: z.enum(ReportStatus),
  surveyId: z.number().int().positive(),
  surveyTitle: z.string(),
  reporterNickname: z.string().nullish(),
  respondentNickname: z.string().nullish(),
  reason: z.enum(AdminReportListItemReason),
});
const reportListSchema = z.object({
  content: z.array(reportListItemSchema),
  counts: z.object({
    all: z.number().int().nonnegative(),
    pendingReview: z.number().int().nonnegative(),
    completed: z.number().int().nonnegative(),
  }),
});
const imageSchema = z.object({ url: z.url({ protocol: /^https?$/ }) });
const reportDetailSchema = z.object({
  report: reportListItemSchema,
  submittedAt: z.iso.datetime({ offset: true }).nullish(),
  durationMinutes: z.number().int().positive(),
  externalUrl: z.url({ protocol: /^https?$/ }),
  minAge: z.number().int().nullish(),
  maxAge: z.number().int().nullish(),
  targetConditions: z.record(z.string(), z.array(z.string())).nullish(),
  targetDescription: z.string().nullish(),
  rewardDescription: z.string().nullish(),
  reasonOther: z.string().nullish(),
  details: z.string().nullish(),
  evidenceImages: z.array(imageSchema),
  responseScreenshot: imageSchema.nullish(),
  reclaimableMinutes: z.number().int().nonnegative().nullish(),
  processing: z
    .object({
      processedByNickname: z.string().nullish(),
      processedAt: z.iso.datetime({ offset: true }).nullish(),
      reclaimedMinutes: z.number().int().nonnegative().nullish(),
      reclaimExplanation: z.string().nullish(),
    })
    .nullish(),
});

export function parseAdminReportList(response: BaseResponseAdminReportListResponse) {
  const result = reportListSchema.safeParse(response?.data);
  if (!result.success) throw new Error(PARSE_ERROR);
  return result.data;
}

export function parseAdminReportDetail(response: BaseResponseAdminReportDetailResponse) {
  const result = reportDetailSchema.safeParse(response?.data);
  if (!result.success) throw new Error(PARSE_ERROR);
  return result.data;
}

export function formatAdminDateTime(dateTime: string | null | undefined) {
  return dateTime ? dayjs(dateTime).format(DATE_TIME_FORMAT) : MESSAGES.emptyValue;
}

/** @description 화면 표시용 신고 번호. 서버 값은 숫자 그대로 쓴다 */
export function formatReportNumber(reportId: number) {
  return `R-${String(reportId).padStart(4, "0")}`;
}

export function getAdminReportReasonLabel(
  report: Pick<AdminReportListItem, "reason"> & { reasonOther?: string | null },
) {
  if (report.reason === AdminReportListItemReason.OTHER && report.reasonOther)
    return report.reasonOther;
  return (
    REPORT_REASON_OPTIONS.find((option) => option.code === report.reason)?.label ?? report.reason
  );
}

export function getAdminReportStatusTone(status: ReportStatus) {
  return status === ReportStatus.PENDING_REVIEW
    ? "bg-cautionary-subtle text-cautionary"
    : "bg-muted text-foreground-secondary";
}

export function getProcessingResult(detail: AdminReportDetail) {
  switch (detail.report.status) {
    case ReportStatus.RECLAIMED:
      return MESSAGES.reclaimedResult(detail.processing?.reclaimedMinutes ?? null);
    case ReportStatus.REJECTED:
      return MESSAGES.rejectedResult;
    case ReportStatus.CANCELED:
      return MESSAGES.canceledResult;
    default:
      return null;
  }
}

/** @description 반려 요청에는 설명을 보내면 서버가 거절하므로 회수일 때만 넣는다 */
export function toDecisionRequest(decision: "RECLAIM" | "REJECT", explanation: string) {
  const trimmedExplanation = explanation.trim();
  return decision === "RECLAIM" && trimmedExplanation
    ? { decision, explanation: trimmedExplanation }
    : { decision };
}

export const ADMIN_REPORT_COPY_COLUMNS = [
  {
    header: MESSAGES.copyColumns.reportNumber,
    getCellText: (row: AdminReportListItem) => formatReportNumber(row.reportId),
  },
  {
    header: MESSAGES.copyColumns.reportedAt,
    getCellText: (row: AdminReportListItem) => formatAdminDateTime(row.reportedAt),
  },
  {
    header: MESSAGES.copyColumns.surveyTitle,
    getCellText: (row: AdminReportListItem) => row.surveyTitle,
  },
  {
    header: MESSAGES.copyColumns.reporter,
    getCellText: (row: AdminReportListItem) => row.reporterNickname,
  },
  {
    header: MESSAGES.copyColumns.respondent,
    getCellText: (row: AdminReportListItem) => row.respondentNickname,
  },
  {
    header: MESSAGES.copyColumns.reason,
    getCellText: (row: AdminReportListItem) => getAdminReportReasonLabel(row),
  },
  {
    header: MESSAGES.copyColumns.status,
    getCellText: (row: AdminReportListItem) => MESSAGES.statusLabels[row.status],
  },
] as const;

export type AdminReportListItem = z.infer<typeof reportListItemSchema>;
export type AdminReportList = z.infer<typeof reportListSchema>;
export type AdminReportDetail = z.infer<typeof reportDetailSchema>;
