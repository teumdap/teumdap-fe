import { z } from "zod";
import {
  type BaseResponseRespondentReportDetailResponse,
  ReportStatus,
  RespondentReportDetailResponseReason,
} from "@/api/generated/models";
import { MY_SURVEY_MESSAGES } from "@/features/my-survey/my-survey-messages";

const reclaimDetailSchema = z.object({
  reportId: z.number().int().positive(),
  status: z.enum(ReportStatus),
  reportedAt: z.iso.datetime({ offset: true }),
  surveyTitle: z.string().min(1),
  submittedAt: z.iso.datetime({ offset: true }),
  reclaimedMinutes: z.number().int().nonnegative().nullish(),
  reason: z.enum(RespondentReportDetailResponseReason),
  explanation: z.string().nullish(),
});

export function parseReclaimDetail(response: BaseResponseRespondentReportDetailResponse) {
  const result = reclaimDetailSchema.safeParse(response?.data);
  if (!result.success) throw new Error(MY_SURVEY_MESSAGES.unknownError);
  return result.data;
}

/** @description 응답자에게는 회수됨과 회수 취소(이의 제기 인정)만 보인다 */
export function getReclaimPresentation(detail: Pick<ReclaimDetail, "status" | "reclaimedMinutes">) {
  const messages = MY_SURVEY_MESSAGES.reclaimDetail;
  return detail.status === ReportStatus.CANCELED
    ? { notice: messages.canceledNotice, badge: messages.canceledBadge, isCanceled: true }
    : {
        notice: messages.reclaimedNotice(detail.reclaimedMinutes ?? null),
        badge: messages.reclaimedBadge,
        isCanceled: false,
      };
}

export type ReclaimDetail = z.infer<typeof reclaimDetailSchema>;
