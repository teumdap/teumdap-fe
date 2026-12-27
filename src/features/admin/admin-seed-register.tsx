"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import {
  AdminSeedSurveyCreateRequestSurveyType,
  type SurveyCreateRequest,
} from "@/api/generated/models";
import { ADMIN_SEED_MESSAGES as MESSAGES } from "@/features/admin/admin-seed-messages";
import { AdminAccessDenied } from "@/features/admin/components/admin-gate";
import { useAdminSeedMutations } from "@/features/admin/hooks/use-admin-seed-surveys";
import { isAdminForbidden } from "@/features/admin/lib/admin-access";
import { parseSeedPublished } from "@/features/admin/lib/admin-seed-survey";
import { SurveyRegister } from "@/features/my-survey/register/survey-register";
import { ROUTES } from "@/lib/routes";

const surveyTypeSchema = z.enum(AdminSeedSurveyCreateRequestSurveyType);
const typeFormSchema = z.object({ surveyType: z.union([z.literal(""), surveyTypeSchema]) });

export function AdminSeedRegister() {
  const { registerMutation } = useAdminSeedMutations();
  const typeForm = useForm<z.infer<typeof typeFormSchema>>({
    resolver: zodResolver(typeFormSchema),
    defaultValues: { surveyType: "" },
  });
  const surveyType = useWatch({ control: typeForm.control, name: "surveyType" });
  async function handleRegisterSeedSurvey(survey: SurveyCreateRequest) {
    const selectedType = surveyTypeSchema.parse(typeForm.getValues("surveyType"));
    const response = await registerMutation.mutateAsync({
      data: { surveyType: selectedType, survey },
    });
    const result = parseSeedPublished(response);
    typeForm.reset();
    return MESSAGES.published(result.chargedMinutes, result.systemBalanceAfter);
  }
  if (isAdminForbidden(registerMutation.error)) return <AdminAccessDenied />;
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-var(--spacing)*22)] w-full max-w-app flex-col rounded-lg border border-line-subtle bg-background">
      <SurveyRegister
        systemRegistration={{
          destination: ROUTES.admin.seedSurveys,
          publish: handleRegisterSeedSurvey,
          canPublish: surveyTypeSchema.safeParse(surveyType).success,
          isPending: registerMutation.isPending,
          isDirty: typeForm.formState.isDirty,
          costNotice: MESSAGES.costNotice,
          publishDescription: MESSAGES.publishDescription,
          initialFields: (
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-label-lg font-semibold">
                {MESSAGES.surveyType} <span className="text-destructive">*</span>
              </legend>
              {Object.values(AdminSeedSurveyCreateRequestSurveyType).map((type) => (
                <label key={type} className="flex items-center gap-2 text-label-md">
                  <input
                    type="radio"
                    value={type}
                    {...typeForm.register("surveyType")}
                    className="size-4 accent-primary"
                  />
                  {MESSAGES.typeOptions[type]}
                </label>
              ))}
            </fieldset>
          ),
        }}
      />
    </div>
  );
}
