import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { useReportDecision } from "@/features/admin/hooks/use-admin-reports";
import { type AdminReportDetail, toDecisionRequest } from "@/features/admin/lib/admin-report";

const MESSAGES = ADMIN_MESSAGES.reports.decision;
const EXPLANATION_LIMIT = 250;
type Decision = "RECLAIM" | "REJECT";

export function AdminReportDecision({ detail }: { detail: AdminReportDetail }) {
  const decisionMutation = useReportDecision();
  const [explanation, setExplanation] = useState("");
  const [pendingDecision, setPendingDecision] = useState<Decision | null>(null);
  const respondent = detail.report.respondentNickname ?? ADMIN_MESSAGES.reports.emptyValue;
  const reporter = detail.report.reporterNickname ?? ADMIN_MESSAGES.reports.emptyValue;

  async function handleConfirmDecision() {
    if (!pendingDecision) return;
    await decisionMutation.mutateAsync({
      reportId: detail.report.reportId,
      data: toDecisionRequest(pendingDecision, explanation),
    });
    toast.success(pendingDecision === "RECLAIM" ? MESSAGES.reclaimed : MESSAGES.rejected);
  }

  return (
    <section className="flex flex-col gap-3 border-t border-line-subtle pt-5">
      <h3 className="text-label-md font-semibold">{ADMIN_MESSAGES.reports.sections.processing}</h3>
      <label className="flex flex-col gap-2 text-label-sm font-semibold">
        <span>
          {MESSAGES.explanationLabel}{" "}
          <span className="font-normal text-foreground-tertiary">{MESSAGES.explanationHint}</span>
        </span>
        <Textarea
          value={explanation}
          maxLength={EXPLANATION_LIMIT}
          placeholder={MESSAGES.explanationPlaceholder}
          disabled={decisionMutation.isPending}
          onChange={(event) => setExplanation(event.target.value)}
          className="min-h-20 text-label-md font-normal"
        />
      </label>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="negative"
          size="sm"
          disabled={decisionMutation.isPending}
          onClick={() => setPendingDecision("RECLAIM")}
        >
          {MESSAGES.reclaim}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={decisionMutation.isPending}
          onClick={() => setPendingDecision("REJECT")}
        >
          {MESSAGES.reject}
        </Button>
      </div>
      <p className="text-caption-lg text-foreground-tertiary">{MESSAGES.guide}</p>
      <ConfirmDialog
        open={pendingDecision !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDecision(null);
        }}
        title={pendingDecision === "RECLAIM" ? MESSAGES.reclaimTitle : MESSAGES.rejectTitle}
        description={
          <>
            <p>
              {pendingDecision === "RECLAIM"
                ? MESSAGES.reclaimDescription(
                    respondent,
                    detail.reclaimableMinutes ?? null,
                    reporter,
                  )
                : MESSAGES.rejectDescription}
            </p>
            <p className="mt-2 text-caption-lg text-foreground-tertiary">{MESSAGES.irreversible}</p>
          </>
        }
        cancelLabel={MESSAGES.cancel}
        confirmLabel={pendingDecision === "RECLAIM" ? MESSAGES.reclaim : MESSAGES.reject}
        tone={pendingDecision === "RECLAIM" ? "negative" : "primary"}
        onConfirm={handleConfirmDecision}
        onConfirmError={(error) => {
          setPendingDecision(null);
          toast.error(error instanceof Error ? error.message : MESSAGES.unknownError);
        }}
      />
    </section>
  );
}
