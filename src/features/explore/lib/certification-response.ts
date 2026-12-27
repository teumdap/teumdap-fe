import { z } from "zod";
import {
  type BaseResponseSurveySubmitResponse,
  SurveySubmitResponseRejectionReason,
  SurveySubmitResponseStatus,
} from "@/api/generated/models";
import { EXPLORE_MESSAGES } from "@/features/explore/explore-messages";

const submissionSchema = z.object({
  responseId: z.number().int().positive(),
  status: z.enum(SurveySubmitResponseStatus),
  paidMinutes: z.number().int().nonnegative(),
  rejectionReason: z.enum(SurveySubmitResponseRejectionReason).nullable(),
  // 첫 응답 축하 모달 판단에만 쓰므로 없으면 제출 자체는 성공으로 본다.
  confirmedResponseCount: z.number().int().nonnegative().optional(),
});

export function parseCertificationResult(response: BaseResponseSurveySubmitResponse) {
  const result = submissionSchema.safeParse(response?.data);
  if (!result.success) throw new Error(EXPLORE_MESSAGES.unknownError);
  return result.data;
}

/** @description 이번 제출로 계정의 첫 확정 응답이 됐는지 */
export function isFirstConfirmedResponse(result: ReturnType<typeof parseCertificationResult>) {
  return (
    result.status === SurveySubmitResponseStatus.CONFIRMED && result.confirmedResponseCount === 1
  );
}
