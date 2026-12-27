"use client";

import dayjs from "dayjs";
import { useRespondentReportDetail } from "@/api/generated/endpoints/survey/survey";
import { AppHeader } from "@/components/common/app-header";
import { EmptyState } from "@/components/common/empty-state";
import { CurrentHelpTime } from "@/components/domain/current-help-time";
import { Badge } from "@/components/ui/badge";
import { ReportSkeleton } from "@/features/my-survey/components/my-survey-skeletons";
import {
  getReclaimPresentation,
  parseReclaimDetail,
  type ReclaimDetail as ReclaimDetailData,
} from "@/features/my-survey/lib/reclaim-detail";
import { getReportReasonLabel } from "@/features/my-survey/lib/report-detail";
import { MY_SURVEY_MESSAGES } from "@/features/my-survey/my-survey-messages";
import { ReportDetailRow } from "@/features/my-survey/report-detail";
import { ROUTES } from "@/lib/routes";
import { getSupportMailHref } from "@/lib/support-mail";
import { UI_MESSAGES } from "@/lib/ui-messages";
import { cn } from "@/lib/utils";

const MESSAGES = MY_SURVEY_MESSAGES.reclaimDetail;
const REPORT_MESSAGES = MY_SURVEY_MESSAGES.reportDetail;
const DATE_TIME_FORMAT = "YYYY.MM.DD HH:mm";

function ReclaimDetailContent({ detail }: { detail: ReclaimDetailData }) {
  const presentation = getReclaimPresentation(detail);
  const supportMailHref = getSupportMailHref();
  return (
    <div className="flex flex-col gap-4 px-page-inset pb-6">
      <p
        role="status"
        className={cn(
          "rounded-sm p-3 text-body-lg font-medium",
          presentation.isCanceled
            ? "bg-muted text-foreground"
            : "bg-cautionary-subtle text-cautionary",
        )}
      >
        {presentation.notice}
      </p>
      <dl className="flex flex-col gap-6">
        <ReportDetailRow label={REPORT_MESSAGES.reportedAt}>
          <time dateTime={detail.reportedAt}>
            {dayjs(detail.reportedAt).format(DATE_TIME_FORMAT)}
          </time>
        </ReportDetailRow>
        <ReportDetailRow label={REPORT_MESSAGES.status}>
          <Badge
            className={cn(
              "h-5.5 rounded-[--spacing(1)] px-1.5 text-label-sm font-medium",
              presentation.isCanceled
                ? "bg-muted text-foreground-secondary"
                : "bg-destructive-subtle text-destructive",
            )}
          >
            {presentation.badge}
          </Badge>
        </ReportDetailRow>
        <ReportDetailRow label={REPORT_MESSAGES.survey}>
          <span className="flex flex-col gap-0.5">
            <span className="wrap-break-word">{detail.surveyTitle}</span>
            <time dateTime={detail.submittedAt} className="text-body-sm text-foreground-quaternary">
              {REPORT_MESSAGES.submittedAt(dayjs(detail.submittedAt).format(DATE_TIME_FORMAT))}
            </time>
          </span>
        </ReportDetailRow>
        <ReportDetailRow label={MESSAGES.reason}>
          <span className="flex flex-col gap-1">
            <span>{getReportReasonLabel({ reason: detail.reason })}</span>
            {detail.explanation && (
              <span className="wrap-break-word whitespace-pre-line text-foreground-secondary">
                {detail.explanation}
              </span>
            )}
          </span>
        </ReportDetailRow>
      </dl>
      <p className="text-body-sm text-foreground-tertiary">
        {MESSAGES.inquiry.beforeLink}
        {supportMailHref ? (
          <a
            href={supportMailHref}
            className="underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {UI_MESSAGES.supportMail.label}
          </a>
        ) : (
          UI_MESSAGES.supportMail.label
        )}
        {MESSAGES.inquiry.afterLink}
      </p>
    </div>
  );
}

export function ReclaimDetail({ reportId }: { reportId: number }) {
  const detailQuery = useRespondentReportDetail<ReclaimDetailData, Error>(reportId, {
    query: { select: parseReclaimDetail, refetchOnMount: "always" },
  });
  let content;
  if (detailQuery.isPending) content = <ReportSkeleton />;
  else if (detailQuery.isError)
    content = (
      <EmptyState
        title={UI_MESSAGES.emptyState.loadFailed.title}
        description={detailQuery.error.message}
        action={{ label: UI_MESSAGES.retry, onClick: () => void detailQuery.refetch() }}
      />
    );
  else content = <ReclaimDetailContent detail={detailQuery.data} />;
  return (
    <>
      <AppHeader
        title={MESSAGES.title}
        back={{ href: ROUTES.notifications }}
        rightSlot={<CurrentHelpTime />}
      />
      {content}
    </>
  );
}
