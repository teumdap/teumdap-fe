import { zodResolver } from "@hookform/resolvers/zod";
import { type ComponentProps, useState } from "react";
import { type UseFormReturn, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_SEED_MESSAGES as MESSAGES } from "@/features/admin/admin-seed-messages";
import { type SeedReclaimValues, seedReclaimSchema } from "@/features/admin/lib/admin-seed-survey";
import { ReceivedResponseDialogContent } from "@/features/my-survey/components/received-response-dialog";
import { type ReceivedResponse } from "@/features/my-survey/lib/my-survey-response";
import { SURVEY_REGISTER_MESSAGES } from "@/features/my-survey/register/survey-register-messages";

function ReclaimResponseForm({
  form,
  onRequestReclaim,
}: {
  form: UseFormReturn<SeedReclaimValues>;
  onRequestReclaim: (reason: SeedReclaimValues) => void;
}) {
  return (
    <form onSubmit={form.handleSubmit(onRequestReclaim)} className="flex flex-col gap-3">
      <FormField
        control={form.control}
        name="reason"
        label={MESSAGES.reason}
        required
        render={({ field, controlProps }) => (
          <Textarea
            {...field}
            {...controlProps}
            maxLength={250}
            className="min-h-20 text-body-sm"
          />
        )}
      />
      <Button type="submit" variant="negative">
        {MESSAGES.reclaim}
      </Button>
    </form>
  );
}

export function SeedResponseDialog({
  screenshot,
  response,
  isReclaiming,
  onReclaim,
  onClose,
  onImageError,
}: {
  screenshot: ComponentProps<typeof ReceivedResponseDialogContent>["screenshot"];
  response: ReceivedResponse;
  isReclaiming: boolean;
  onReclaim: (reason: string) => Promise<void>;
  onClose: () => void;
  onImageError: () => void;
}) {
  const form = useForm<SeedReclaimValues>({
    resolver: zodResolver(seedReclaimSchema),
    defaultValues: { reason: "" },
    mode: "onChange",
  });
  const [confirmation, setConfirmation] = useState<SeedReclaimValues | null>(null);
  if (confirmation)
    return (
      <ConfirmDialog
        open
        onOpenChange={(open) => {
          if (!open) setConfirmation(null);
        }}
        title={MESSAGES.reclaimTitle}
        description={
          <>
            <p>{MESSAGES.reclaimNotice}</p>
            <p className="mt-2 wrap-break-word whitespace-pre-line">{confirmation.reason}</p>
          </>
        }
        confirmLabel={MESSAGES.reclaim}
        cancelLabel={SURVEY_REGISTER_MESSAGES.cancel}
        tone="negative"
        onConfirm={async () => {
          await onReclaim(seedReclaimSchema.parse(confirmation).reason);
          toast.success(MESSAGES.reclaimed);
        }}
        onConfirmError={(error) => {
          setConfirmation(null);
          toast.error(error instanceof Error ? error.message : MESSAGES.unknownError);
        }}
      />
    );
  const canReclaim = response.canReport && !response.reportId;
  return (
    <ReceivedResponseDialogContent
      response={response}
      screenshot={screenshot}
      onImageError={onImageError}
      onClose={() => {
        if (!isReclaiming) onClose();
      }}
      action={
        canReclaim ? (
          <ReclaimResponseForm form={form} onRequestReclaim={setConfirmation} />
        ) : (
          <p className="text-caption-lg text-foreground-tertiary">{MESSAGES.reclaimUnavailable}</p>
        )
      }
    />
  );
}
