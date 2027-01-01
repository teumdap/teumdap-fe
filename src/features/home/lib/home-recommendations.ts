import { z } from "zod";
import { CardStatus } from "@/api/generated/models";
import { recruitmentSchema, type SurveyId } from "@/api/survey-response";
import { HOME_MESSAGES } from "@/features/home/home-messages";

const recommendationSchema = z.object({
  surveyId: z.number().int().positive(),
  title: z.string().min(1),
  targetDescription: z.string().nullish(),
  durationMinutes: z.number().int().positive(),
  payMinutes: z.number().int().nonnegative(),
  rewardDescription: z.string().nullish(),
  status: z.enum(CardStatus),
  recruitment: recruitmentSchema,
  answeredMySurvey: z.boolean(),
  completed: z.boolean(),
});
const recommendationsResponseSchema = z.object({
  data: z.object({
    recDate: z.iso.date(),
    goalSurveys: z.array(recommendationSchema),
    moreSurveys: z.array(recommendationSchema),
    goalMinutes: z.number().int().nonnegative(),
    goalEarnedMinutes: z.number().int().nonnegative(),
    todayEarnedMinutes: z.number().int().nonnegative(),
    balanceMinutes: z.number().int(),
  }),
});

export function parseHomeRecommendations(response: unknown) {
  const result = recommendationsResponseSchema.safeParse(response);
  if (!result.success) throw new Error(HOME_MESSAGES.unknownError);
  return result.data.data;
}

export type RecommendedSurvey = z.infer<typeof recommendationSchema>;
export type HomeRecommendations = ReturnType<typeof parseHomeRecommendations>;

/** @description 되돌리기를 기다리는 동안 숨긴 설문을 목록에서 뺀다. 되돌리면 원래 자리로 돌아온다 */
export function excludeHiddenSurveys(
  recommendations: HomeRecommendations,
  hiddenSurveyIds: ReadonlySet<SurveyId>,
): HomeRecommendations {
  if (hiddenSurveyIds.size === 0) return recommendations;
  const isVisible = (survey: RecommendedSurvey) => !hiddenSurveyIds.has(survey.surveyId);
  return {
    ...recommendations,
    goalSurveys: recommendations.goalSurveys.filter(isVisible),
    moreSurveys: recommendations.moreSurveys.filter(isVisible),
  };
}
