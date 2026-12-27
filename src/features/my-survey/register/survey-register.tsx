"use client";

import { type ReactNode } from "react";
import { FormProvider } from "react-hook-form";
import { AppHeader } from "@/components/common/app-header";
import { BottomCTA } from "@/components/common/bottom-cta";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { HelpTimeChip } from "@/components/domain/help-time-chip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SurveyRegisterSkeleton } from "@/features/my-survey/components/my-survey-skeletons";
import { SurveyInfoStep } from "@/features/my-survey/register/components/survey-info-step";
import { SurveyIntroStep } from "@/features/my-survey/register/components/survey-intro-step";
import { SurveyScaleStep } from "@/features/my-survey/register/components/survey-scale-step";
import { SurveyStepProgress } from "@/features/my-survey/register/components/survey-step-progress";
import { SurveyTargetStep } from "@/features/my-survey/register/components/survey-target-step";
import {
  type SurveyRegisterTarget,
  useSurveyRegister,
} from "@/features/my-survey/register/hooks/use-survey-register";
import { SURVEY_REGISTER_MESSAGES as REGISTER_MESSAGES } from "@/features/my-survey/register/survey-register-messages";
import { SURVEY_STEPS } from "@/features/my-survey/register/survey-register-schema";
import { ROUTES } from "@/lib/routes";
import { UI_MESSAGES } from "@/lib/ui-messages";

type SystemRegistration = SurveyRegisterTarget & {
  initialFields: ReactNode;
  costNotice: string;
  publishDescription: (minutes: number) => string;
};

export function SurveyRegister({
  systemRegistration,
}: {
  systemRegistration?: SystemRegistration;
}) {
  const registration = useSurveyRegister(systemRegistration);
  const { form, step, dialog, balanceQuery, targetOptionsQuery } = registration;
  const isLoading = targetOptionsQuery.isPending || (!systemRegistration && balanceQuery.isPending);
  const loadError = targetOptionsQuery.error ?? (!systemRegistration ? balanceQuery.error : null);
  const isReady = targetOptionsQuery.isSuccess && (systemRegistration || balanceQuery.isSuccess);
  const previousStep = SURVEY_STEPS[step].previous;
  return (
    <>
      <AppHeader
        title={REGISTER_MESSAGES.title}
        back={{ onBack: () => registration.handleRequestLeave(registration.destination) }}
        rightSlot={
          !systemRegistration &&
          balanceQuery.data !== undefined && (
            <div
              onClickCapture={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                registration.handleRequestLeave(ROUTES.helpTime);
              }}
            >
              <HelpTimeChip helpTimeBalance={balanceQuery.data} />
            </div>
          )
        }
      />
      {isLoading && <SurveyRegisterSkeleton />}
      {loadError && (
        <div className="p-page-inset">
          <EmptyState
            title={REGISTER_MESSAGES.loadFailed}
            description={loadError.message}
            action={{
              label: UI_MESSAGES.retry,
              onClick: () =>
                Promise.all([
                  ...(systemRegistration ? [] : [balanceQuery.refetch()]),
                  targetOptionsQuery.refetch(),
                ]),
              disabled: balanceQuery.isFetching || targetOptionsQuery.isFetching,
            }}
          />
        </div>
      )}
      {isReady && targetOptionsQuery.data && (
        <FormProvider {...form}>
          {!systemRegistration && balanceQuery.data !== undefined && balanceQuery.data < 0 && (
            <div className="p-page-inset">
              <Alert variant="destructive">
                <AlertDescription>{REGISTER_MESSAGES.negativeHelpTime}</AlertDescription>
              </Alert>
            </div>
          )}
          <div className="flex flex-col gap-8 px-page-inset pt-2 pb-10">
            {step === "info" && systemRegistration?.initialFields}
            <SurveyStepProgress step={step} headingRef={registration.headingRef} />
            <form
              id="survey-register"
              onSubmit={(event) => {
                event.preventDefault();
                void registration.handleContinue();
              }}
            >
              {step === "info" && <SurveyInfoStep />}
              {step === "target" && <SurveyTargetStep options={targetOptionsQuery.data} />}
              {step === "intro" && <SurveyIntroStep />}
              {step === "scale" && (
                <SurveyScaleStep
                  helpTimeBalance={systemRegistration ? undefined : balanceQuery.data}
                  systemCostNotice={systemRegistration?.costNotice}
                />
              )}
            </form>
          </div>
          {systemRegistration ? (
            <div className="sticky bottom-0 mt-auto grid auto-cols-fr grid-flow-col gap-layout-gap bg-background p-page-inset">
              {previousStep && (
                <Button
                  variant="secondary"
                  size="lg"
                  disabled={registration.isPublishing}
                  onClick={() => registration.handleChangeStep(previousStep)}
                >
                  {REGISTER_MESSAGES.previous}
                </Button>
              )}
              <Button
                variant="inverse"
                size="lg"
                type="submit"
                form="survey-register"
                disabled={
                  registration.isPublishing ||
                  (step === "scale" ? !registration.canPublish : !registration.validStep)
                }
              >
                {step === "scale" ? REGISTER_MESSAGES.register : REGISTER_MESSAGES.next}
              </Button>
            </div>
          ) : (
            <BottomCTA
              primaryAction={{
                label: step === "scale" ? REGISTER_MESSAGES.register : REGISTER_MESSAGES.next,
                type: "submit",
                form: "survey-register",
                disabled: step === "scale" ? !registration.canPublish : !registration.validStep,
              }}
              secondaryAction={
                previousStep
                  ? {
                      label: REGISTER_MESSAGES.previous,
                      onClick: () => registration.handleChangeStep(previousStep),
                    }
                  : undefined
              }
            />
          )}
        </FormProvider>
      )}
      <ConfirmDialog
        open={dialog?.kind === "leave"}
        onOpenChange={(open) => {
          if (!open) registration.setDialog(null);
        }}
        title={REGISTER_MESSAGES.leaveTitle}
        description={REGISTER_MESSAGES.leaveDescription}
        confirmLabel={REGISTER_MESSAGES.discard}
        cancelLabel={REGISTER_MESSAGES.cancel}
        tone="negative"
        onConfirm={registration.handleConfirmLeave}
        onConfirmError={registration.handleConfirmError}
      />
      <ConfirmDialog
        open={dialog?.kind === "publish"}
        onOpenChange={(open) => {
          if (!open) registration.setDialog(null);
        }}
        title={REGISTER_MESSAGES.publishTitle}
        description={(
          systemRegistration?.publishDescription ?? REGISTER_MESSAGES.publishDescription
        )(registration.requiredHelpTime)}
        confirmLabel={REGISTER_MESSAGES.register}
        cancelLabel={REGISTER_MESSAGES.cancel}
        onConfirm={registration.handleConfirmPublish}
        onConfirmError={registration.handleConfirmError}
      />
    </>
  );
}
