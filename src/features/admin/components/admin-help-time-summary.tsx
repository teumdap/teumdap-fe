import { ADMIN_HELP_TIME_MESSAGES as MESSAGES } from "@/features/admin/admin-help-time-messages";
import {
  type AdminHelpTimeSummaryData,
  formatAdminMinutes,
} from "@/features/admin/lib/admin-help-time";
import { cn } from "@/lib/utils";

export function AdminHelpTimeSummary({ summary }: { summary: AdminHelpTimeSummaryData }) {
  return (
    <div className="flex flex-col gap-3">
      {!summary.balanced && (
        <p
          role="alert"
          className="rounded-sm bg-destructive-subtle px-4 py-3 text-label-sm font-semibold text-destructive"
        >
          {MESSAGES.warning}
        </p>
      )}
      <dl className="grid grid-cols-2 gap-3">
        <div
          className={cn(
            "rounded-md border p-4",
            summary.balanced
              ? "border-positive bg-(--surface-positive-secondary)"
              : "border-destructive bg-destructive-subtle",
          )}
        >
          <dt className="text-caption-lg text-foreground-secondary">{MESSAGES.totalLabel}</dt>
          <dd className="mt-0.5 text-heading-lg font-semibold tabular-nums">
            {formatAdminMinutes(summary.totalMinutes)}
          </dd>
          <dd className="mt-0.5 text-label-md">
            {summary.balanced ? MESSAGES.balanced : MESSAGES.unbalanced}
          </dd>
        </div>
        <div className="rounded-md border border-line-subtle bg-background p-4">
          <dt className="text-caption-lg text-foreground-secondary">{MESSAGES.systemLabel}</dt>
          <dd className="mt-0.5 text-heading-lg font-semibold tabular-nums">
            {formatAdminMinutes(summary.systemBalanceMinutes)}
          </dd>
          <dd className="mt-0.5 text-label-md text-foreground-secondary">{MESSAGES.unlimited}</dd>
        </div>
      </dl>
    </div>
  );
}
