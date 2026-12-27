"use client";
import { useRef, useState } from "react";
import { MyRegisteredSurveyResponseStatus } from "@/api/generated/models";
import { type ResponseId, type SurveyId } from "@/api/survey-response";
import { AppHeader } from "@/components/common/app-header";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { ADMIN_SEED_MESSAGES as MESSAGES } from "@/features/admin/admin-seed-messages";
import { AdminAccessDenied } from "@/features/admin/components/admin-gate";
import { SeedResponseDialog } from "@/features/admin/components/seed-surveys/seed-response-dialog";
import {
  useAdminSeedMutations,
  useAdminSeedResponses,
  useAdminSeedScreenshot,
  useAdminSeedSurveys,
} from "@/features/admin/hooks/use-admin-seed-surveys";
import { isAdminForbidden } from "@/features/admin/lib/admin-access";
import { formatAdminDateTime } from "@/features/admin/lib/admin-report";
import { getSeedTypeLabel } from "@/features/admin/lib/admin-seed-survey";
import {
  CloseSurveyDialogContent,
  showSurveyClosed,
} from "@/features/my-survey/components/close-survey-dialog";
import { ReceivedResponsesSkeleton } from "@/features/my-survey/components/my-survey-skeletons";
import { ReceivedResponseCard } from "@/features/my-survey/components/received-response-card";
import { RecruitmentSummary } from "@/features/my-survey/components/recruitment-summary";
import { MY_SURVEY_MESSAGES } from "@/features/my-survey/my-survey-messages";
import { ROUTES } from "@/lib/routes";
import { UI_MESSAGES } from "@/lib/ui-messages";

type SeedDialog = { kind: "response"; responseId: ResponseId } | { kind: "close" } | null;
export function AdminSeedResponses({ surveyId }: { surveyId: SurveyId }) {
  const responsesQuery = useAdminSeedResponses(surveyId);
  const surveysQuery = useAdminSeedSurveys();
  const { closeMutation, reclaimMutation } = useAdminSeedMutations();
  const [dialog, setDialog] = useState<SeedDialog>(null);
  const refreshedScreenshots = useRef(false);
  const selectedResponse =
    dialog?.kind === "response"
      ? responsesQuery.data?.received.responses.find(
          (response) => response.responseId === dialog.responseId,
        )
      : undefined;
  const screenshotQuery = useAdminSeedScreenshot(
    surveyId,
    selectedResponse?.responseId ?? 0,
    !!selectedResponse?.screenshotUrl,
  );
  function handleExpiredScreenshot() {
    if (refreshedScreenshots.current) return;
    refreshedScreenshots.current = true;
    void responsesQuery.refetch();
  }
  const errors = [
    screenshotQuery.error,
    responsesQuery.error,
    surveysQuery.error,
    closeMutation.error,
    reclaimMutation.error,
  ];
  if (errors.some(isAdminForbidden)) return <AdminAccessDenied />;
  const loadError = responsesQuery.error ?? surveysQuery.error;
  let content;
  if (responsesQuery.isPending || surveysQuery.isPending) content = <ReceivedResponsesSkeleton />;
  else if (loadError)
    content = (
      <EmptyState
        title={UI_MESSAGES.emptyState.loadFailed.title}
        description={loadError.message}
        action={{
          label: UI_MESSAGES.retry,
          onClick: () => void Promise.all([responsesQuery.refetch(), surveysQuery.refetch()]),
        }}
      />
    );
  else if (responsesQuery.data) {
    const detail = responsesQuery.data;
    const survey = detail.received;
    const seedSurvey = surveysQuery.data?.find((seed) => seed.surveyId === surveyId);
    content = (
      <>
        <p className="text-caption-lg text-foreground-secondary">
          {seedSurvey && `${getSeedTypeLabel(seedSurvey.surveyType)} · `}
          {MESSAGES.registeredBy}: {detail.registeredBy ?? "-"} ·{" "}
          {formatAdminDateTime(detail.registeredAt)}
          {detail.closedAt && (
            <>
              <br />
              {MESSAGES.closedBy}: {detail.closedBy ?? "-"} · {formatAdminDateTime(detail.closedAt)}
            </>
          )}
        </p>
        <div className="rounded-sm bg-muted p-2.5">
          <RecruitmentSummary survey={survey} />
        </div>
        {survey.status === MyRegisteredSurveyResponseStatus.OPEN && (
          <Button variant="secondary" onClick={() => setDialog({ kind: "close" })}>
            {MY_SURVEY_MESSAGES.earlyClose}
          </Button>
        )}
        {survey.responses.length ? (
          <ul className="grid grid-cols-2 gap-4">
            {survey.responses.map((response) => (
              <li key={response.responseId} className="min-w-0">
                <ReceivedResponseCard
                  response={response}
                  onImageError={handleExpiredScreenshot}
                  onViewResponse={() =>
                    setDialog({ kind: "response", responseId: response.responseId })
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="my-16 text-center text-body-md text-foreground-secondary">
            {MY_SURVEY_MESSAGES.receivedEmpty.title}
          </p>
        )}
        {selectedResponse && (
          <SeedResponseDialog
            key={selectedResponse.responseId}
            screenshot={screenshotQuery}
            response={selectedResponse}
            onImageError={handleExpiredScreenshot}
            onClose={() => setDialog(null)}
            isReclaiming={reclaimMutation.isPending}
            onReclaim={async (reason) => {
              await reclaimMutation.mutateAsync({
                surveyId,
                responseId: selectedResponse.responseId,
                data: { reason },
              });
            }}
          />
        )}
        {dialog?.kind === "close" && (
          <CloseSurveyDialogContent
            survey={survey}
            closingNotice={MESSAGES.closeNotice}
            onClose={() => setDialog(null)}
            onConfirm={async () => {
              const response = await closeMutation.mutateAsync({ surveyId });
              showSurveyClosed(response.data?.returnedMinutes);
            }}
          />
        )}
      </>
    );
  }
  return (
    <div className="mx-auto w-full max-w-app rounded-lg border border-line-subtle bg-background">
      <AppHeader
        title={MY_SURVEY_MESSAGES.receivedResponses}
        back={{ href: ROUTES.admin.seedSurveys }}
      />
      <div className="flex flex-col gap-4 p-page-inset">{content}</div>
    </div>
  );
}
