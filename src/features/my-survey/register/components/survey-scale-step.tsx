"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { SurveyHelpTimeSummary } from "@/features/my-survey/components/survey-help-time-summary";
import { SurveyDurationField } from "@/features/my-survey/register/components/survey-duration-field";
import { SurveyRespondentStepper } from "@/features/my-survey/register/components/survey-respondent-stepper";
import { getHelpTimeCost } from "@/features/my-survey/register/lib/survey-help-time-cost";
import { SURVEY_REGISTER_MESSAGES } from "@/features/my-survey/register/survey-register-messages";
import { type SurveyRegisterValues } from "@/features/my-survey/register/survey-register-schema";

export function SurveyScaleStep({
  helpTimeBalance,
  systemCostNotice,
}: {
  helpTimeBalance?: number;
  systemCostNotice?: string;
}) {
  const { control } = useFormContext<SurveyRegisterValues>();
  const [respondentCount, durationMinutes] = useWatch({
    control,
    name: ["respondentCount", "durationMinutes"],
  });
  const helpTimeCost =
    helpTimeBalance === undefined
      ? null
      : getHelpTimeCost({ respondentCount, durationMinutes }, helpTimeBalance);
  const requiredHelpTime = Number(respondentCount) * Number(durationMinutes);
  return (
    <div className="flex flex-col gap-7">
      <SurveyDurationField />
      <SurveyRespondentStepper />
      {helpTimeCost && helpTimeBalance !== undefined ? (
        <SurveyHelpTimeSummary
          helpTimeBalance={helpTimeBalance}
          requiredHelpTime={
            helpTimeCost.status === "incomplete" ? 0 : helpTimeCost.requiredHelpTime
          }
          missingHelpTime={
            helpTimeCost.status === "insufficient" ? helpTimeCost.missingHelpTime : 0
          }
          costFormula={
            helpTimeCost.status === "incomplete"
              ? undefined
              : SURVEY_REGISTER_MESSAGES.costFormula(
                  helpTimeCost.durationMinutes,
                  helpTimeCost.respondentCount,
                )
          }
        />
      ) : (
        <section
          aria-live="polite"
          className="flex flex-col gap-2.5 rounded-sm bg-muted p-4 text-label-md"
        >
          <div className="flex items-center justify-between gap-2">
            <span>{SURVEY_REGISTER_MESSAGES.requiredHelpTime}</span>
            <span className="text-title-lg font-semibold">
              {Number.isSafeInteger(requiredHelpTime) && requiredHelpTime > 0
                ? requiredHelpTime
                : 0}
              분
            </span>
          </div>
          <p className="text-body-sm text-foreground-secondary">{systemCostNotice}</p>
        </section>
      )}
    </div>
  );
}
