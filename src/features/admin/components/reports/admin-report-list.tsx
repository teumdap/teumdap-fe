import { ListReportsStatus } from "@/api/generated/models";
import { EmptyState } from "@/components/common/empty-state";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { AdminTableToolbar } from "@/features/admin/components/admin-table-toolbar";
import {
  type AdminReportFilter,
  useAdminReportList,
} from "@/features/admin/hooks/use-admin-reports";
import {
  ADMIN_REPORT_COPY_COLUMNS,
  type AdminReportList,
  formatAdminDateTime,
  formatReportNumber,
  getAdminReportReasonLabel,
} from "@/features/admin/lib/admin-report";
import { UI_MESSAGES } from "@/lib/ui-messages";
import { cn } from "@/lib/utils";

const MESSAGES = ADMIN_MESSAGES.reports;
const TAB_COUNT_KEYS = {
  [ListReportsStatus.ALL]: "all",
  [ListReportsStatus.PENDING_REVIEW]: "pendingReview",
  [ListReportsStatus.COMPLETED]: "completed",
} as const satisfies Record<ListReportsStatus, keyof AdminReportList["counts"]>;

function ReportTabs({
  status,
  counts,
  onSelectStatus,
}: {
  status: ListReportsStatus;
  counts: AdminReportList["counts"] | undefined;
  onSelectStatus: (status: ListReportsStatus) => void;
}) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-line-subtle px-3">
      {Object.values(ListReportsStatus).map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={tab === status}
          onClick={() => onSelectStatus(tab)}
          className={cn(
            "-mb-px border-b-2 border-transparent px-3 py-2.5 text-label-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
            tab === status
              ? "border-primary font-semibold text-brand"
              : "text-foreground-secondary",
          )}
        >
          {MESSAGES.tabs[tab]} {counts?.[TAB_COUNT_KEYS[tab]] ?? ""}
        </button>
      ))}
    </div>
  );
}

export function AdminReportListCard({
  filter,
  searchText,
  selectedReportId,
  onSelectStatus,
  onSearchChange,
  onSelectReport,
}: {
  filter: AdminReportFilter;
  searchText: string;
  selectedReportId: number | null;
  onSelectStatus: (status: ListReportsStatus) => void;
  onSearchChange: (searchText: string) => void;
  onSelectReport: (reportId: number) => void;
}) {
  const reportsQuery = useAdminReportList(filter);
  const reports = reportsQuery.data?.content ?? [];
  let content;
  if (reportsQuery.isPending) content = <LoadingSpinner label={MESSAGES.loading} />;
  else if (reportsQuery.isError)
    content = (
      <EmptyState
        appearance="plain"
        title={UI_MESSAGES.emptyState.loadFailed.title}
        description={reportsQuery.error.message}
        action={{ label: UI_MESSAGES.retry, onClick: () => void reportsQuery.refetch() }}
      />
    );
  else if (reports.length === 0) content = <EmptyState appearance="plain" {...MESSAGES.empty} />;
  else
    content = (
      <ul aria-label={MESSAGES.listLabel} className="divide-y divide-line-subtle">
        {reports.map((report) => (
          <li key={report.reportId}>
            <button
              type="button"
              aria-current={report.reportId === selectedReportId ? "true" : undefined}
              onClick={() => onSelectReport(report.reportId)}
              className={cn(
                "flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                report.reportId === selectedReportId ? "bg-accent" : "hover:bg-muted",
              )}
            >
              <span className="text-label-md font-semibold">{report.surveyTitle}</span>
              <span className="text-caption-lg text-foreground-secondary">
                {[
                  formatReportNumber(report.reportId),
                  MESSAGES.reportedAt(formatAdminDateTime(report.reportedAt)),
                  getAdminReportReasonLabel(report),
                ].join(" · ")}{" "}
                ·{" "}
                <span className="font-semibold text-foreground">
                  {MESSAGES.statusLabels[report.status]}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  return (
    <section className="overflow-hidden rounded-lg border border-line-subtle bg-background">
      <ReportTabs
        status={filter.status}
        counts={reportsQuery.data?.counts}
        onSelectStatus={onSelectStatus}
      />
      <AdminTableToolbar
        search={{ text: searchText, placeholder: MESSAGES.searchPlaceholder, onSearchChange }}
        columns={ADMIN_REPORT_COPY_COLUMNS}
        rows={reports}
      />
      {content}
    </section>
  );
}
