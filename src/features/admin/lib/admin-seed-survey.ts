import { z } from "zod";
import {
  AdminSeedSurveyListItemSurveyType,
  type BaseResponseAdminSeedSurveyCreateResponse,
  type BaseResponseAdminSeedSurveyListResponse,
  type BaseResponseAdminSeedSurveyResponsesResponse,
} from "@/api/generated/models";
import { type ProfileOptions } from "@/components/domain/profile-form/profile-options-schema";
import { ADMIN_SEED_MESSAGES as MESSAGES } from "@/features/admin/admin-seed-messages";
import { formatAdminDateTime } from "@/features/admin/lib/admin-report";
import { parseReceivedResponses } from "@/features/my-survey/lib/my-survey-response";
import { getSurveyTargetSummary } from "@/lib/survey-target-summary";

const countSchema = z.number().int().nonnegative();
const seedSurveySchema = z.object({
  surveyId: z.number().int().positive(),
  surveyType: z.enum(AdminSeedSurveyListItemSurveyType),
  createdAt: z.string().min(1),
  title: z.string().min(1),
  externalUrl: z.url({ protocol: /^https?$/ }),
  durationMinutes: z.number().int().positive(),
  target: z.object({
    minAge: z.number().int().nullish(),
    maxAge: z.number().int().nullish(),
    conditions: z.record(z.string(), z.array(z.string())).nullish(),
    description: z.string().nullish(),
  }),
  targetCount: z.number().int().positive(),
  confirmedCount: countSchema,
  inProgressCount: countSchema,
});
const listSchema = z.object({ content: z.array(seedSurveySchema) });
const operatorSchema = z.object({
  registeredBy: z.string().nullish(),
  registeredAt: z.iso.datetime({ offset: true }),
  closedBy: z.string().nullish(),
  closedAt: z.iso.datetime({ offset: true }).nullish(),
});
const publishedSchema = z.object({
  surveyId: z.number().int().positive(),
  chargedMinutes: countSchema,
  systemBalanceAfter: z.number().int(),
});
export const seedReclaimSchema = z.object({
  reason: z.string().trim().min(1, MESSAGES.requiredReason).max(250, MESSAGES.reasonLimit),
});
export type SeedReclaimValues = z.infer<typeof seedReclaimSchema>;
export type AdminSeedSurvey = z.infer<typeof seedSurveySchema>;

export function parseSeedSurveys(response: BaseResponseAdminSeedSurveyListResponse) {
  const parsed = listSchema.safeParse(response?.data);
  if (!parsed.success) throw new Error(MESSAGES.unknownError);
  return parsed.data.content;
}
export function parseSeedResponses(response: BaseResponseAdminSeedSurveyResponsesResponse) {
  const operators = operatorSchema.safeParse(response?.data);
  if (!operators.success) throw new Error(MESSAGES.unknownError);
  return { ...operators.data, received: parseReceivedResponses({ data: response.data?.received }) };
}
export function parseSeedPublished(response: BaseResponseAdminSeedSurveyCreateResponse) {
  const parsed = publishedSchema.safeParse(response?.data);
  if (!parsed.success) throw new Error(MESSAGES.unknownError);
  return parsed.data;
}
export function getSeedTargetSummary(survey: AdminSeedSurvey, options: ProfileOptions) {
  return getSurveyTargetSummary(
    {
      minAge: survey.target.minAge ?? undefined,
      maxAge: survey.target.maxAge ?? undefined,
      targetConditions: survey.target.conditions ?? undefined,
      targetDescription: survey.target.description ?? undefined,
    },
    options,
  );
}
export function getSeedTypeLabel(surveyType: AdminSeedSurvey["surveyType"]) {
  return MESSAGES.types[surveyType];
}
export function getSeedCopyColumns(options: ProfileOptions) {
  return [
    {
      header: MESSAGES.columns.createdAt,
      getCellText: (survey: AdminSeedSurvey) => formatAdminDateTime(survey.createdAt),
    },
    {
      header: MESSAGES.columns.surveyType,
      getCellText: (survey: AdminSeedSurvey) => getSeedTypeLabel(survey.surveyType),
    },
    { header: MESSAGES.columns.title, getCellText: (survey: AdminSeedSurvey) => survey.title },
    {
      header: MESSAGES.columns.externalUrl,
      getCellText: (survey: AdminSeedSurvey) => survey.externalUrl,
    },
    {
      header: MESSAGES.columns.durationMinutes,
      getCellText: (survey: AdminSeedSurvey) => survey.durationMinutes,
    },
    {
      header: MESSAGES.columns.target,
      getCellText: (survey: AdminSeedSurvey) => getSeedTargetSummary(survey, options),
    },
    {
      header: MESSAGES.columns.targetCount,
      getCellText: (survey: AdminSeedSurvey) => survey.targetCount,
    },
    {
      header: MESSAGES.columns.confirmedCount,
      getCellText: (survey: AdminSeedSurvey) => survey.confirmedCount,
    },
    {
      header: MESSAGES.columns.inProgressCount,
      getCellText: (survey: AdminSeedSurvey) => survey.inProgressCount,
    },
  ];
}
