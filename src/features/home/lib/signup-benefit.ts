import { z } from "zod";
import { type BaseResponseCurrentUserResponse } from "@/api/generated/models";
import { type SurveyId } from "@/api/survey-response";

const signupBenefitSchema = z.object({
  signupBenefitReceived: z.boolean(),
  signupBenefitSurveyId: z.number().int().positive().nullable(),
  signupBenefitModalDismissedAt: z.string().nullable(),
});

/**
 * @description 가입 혜택 모달을 띄울 설문 id. 혜택을 받았거나 [나중에]를 눌렀거나 참여할 설문이 없으면 null.
 * 서버 응답이 예상과 다르면 모달을 띄우지 않는다(홈 화면을 막지 않기 위해).
 */
export function getSignupBenefitPromptSurveyId(
  response: BaseResponseCurrentUserResponse,
): SurveyId | null {
  const result = signupBenefitSchema.safeParse(response?.data);
  if (!result.success) return null;
  const { signupBenefitReceived, signupBenefitSurveyId, signupBenefitModalDismissedAt } =
    result.data;
  if (signupBenefitReceived || signupBenefitModalDismissedAt !== null) return null;
  return signupBenefitSurveyId;
}
