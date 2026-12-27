import { type ReactNode } from "react";
import { ReportStatus } from "@/api/generated/models";
import { EmptyState } from "@/components/common/empty-state";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { AdminReportDecision } from "@/features/admin/components/reports/admin-report-decision";
import {
  useAdminReportDetail,
  useSurveyTargetOptions,
} from "@/features/admin/hooks/use-admin-reports";
import {
  type AdminReportDetail,
  formatAdminDateTime,
  formatReportNumber,
  getAdminReportReasonLabel,
  getAdminReportStatusTone,
  getProcessingResult,
} from "@/features/admin/lib/admin-report";
import { getSurveyTargetSummary } from "@/lib/survey-target-summary";
import { UI_MESSAGES } from "@/lib/ui-messages";
import { cn } from "@/lib/utils";

const MESSAGES = ADMIN_MESSAGES.reports;
const FIELDS = MESSAGES.fields;

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-line-subtle pt-5 first:border-t-0 first:pt-0">
      <h3 className="text-label-md font-semibold">{title}</h3>
      <dl className="grid grid-cols-[8.75rem_1fr] gap-x-4 gap-y-2 text-label-sm">{children}</dl>
    </section>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-foreground-secondary">{label}</dt>
      <dd className="min-w-0 wrap-break-word whitespace-pre-line">
        {children ?? MESSAGES.emptyValue}
      </dd>
    </>
  );
}

function ImageGallery({ images, caption }: { images: { url: string }[]; caption: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      {images.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-sm border border-line-subtle text-caption-lg text-foreground-tertiary">
          {MESSAGES.noImage}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <a
              key={image.url}
              href={image.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={MESSAGES.openImage(index + 1)}
              className="h-40 w-32 overflow-hidden rounded-sm border border-line-subtle bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- 만료되는 서명 URL을 브라우저에서 직접 조회한다. */}
              <img src={image.url} alt="" className="size-full object-cover object-top" />
            </a>
          ))}
        </div>
      )}
      <p className="text-caption-lg text-foreground-tertiary">{caption}</p>
    </div>
  );
}

function ReportDetailBody({ detail }: { detail: AdminReportDetail }) {
  const targetOptionsQuery = useSurveyTargetOptions();
  const processingResult = getProcessingResult(detail);
  const target = targetOptionsQuery.data
    ? getSurveyTargetSummary(
        {
          minAge: detail.minAge ?? undefined,
          maxAge: detail.maxAge ?? undefined,
          targetConditions: detail.targetConditions ?? undefined,
          targetDescription: detail.targetDescription ?? undefined,
        },
        targetOptionsQuery.data,
      )
    : detail.targetDescription;
  return (
    <div className="flex flex-col gap-5">
      {processingResult && (
        <DetailSection title={MESSAGES.sections.processing}>
          <DetailRow label={FIELDS.processingResult}>{processingResult}</DetailRow>
          <DetailRow label={FIELDS.processedBy}>
            {MESSAGES.processedBy(
              detail.processing?.processedByNickname ?? MESSAGES.emptyValue,
              formatAdminDateTime(detail.processing?.processedAt),
            )}
          </DetailRow>
          {detail.processing?.reclaimExplanation && (
            <DetailRow label={FIELDS.reclaimExplanation}>
              {detail.processing.reclaimExplanation}
            </DetailRow>
          )}
          <p className="col-span-2 text-caption-lg text-foreground-tertiary">
            {MESSAGES.processedNotice}
          </p>
        </DetailSection>
      )}
      <DetailSection title={MESSAGES.sections.report}>
        <DetailRow label={FIELDS.reportedAt}>
          {formatAdminDateTime(detail.report.reportedAt)}
        </DetailRow>
        <DetailRow label={FIELDS.reporter}>{detail.report.reporterNickname}</DetailRow>
        <DetailRow label={FIELDS.respondent}>{detail.report.respondentNickname}</DetailRow>
        <DetailRow label={FIELDS.reason}>
          {getAdminReportReasonLabel({ ...detail.report, reasonOther: detail.reasonOther })}
        </DetailRow>
        <DetailRow label={FIELDS.details}>{detail.details}</DetailRow>
        <DetailRow label={FIELDS.evidence}>
          <ImageGallery images={detail.evidenceImages} caption={MESSAGES.evidenceCaption} />
        </DetailRow>
      </DetailSection>
      <DetailSection title={MESSAGES.sections.survey}>
        <DetailRow label={FIELDS.surveyTitle}>{detail.report.surveyTitle}</DetailRow>
        <DetailRow label={FIELDS.surveyLink}>
          <a
            href={detail.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-info underline underline-offset-2"
          >
            {detail.externalUrl}
          </a>
        </DetailRow>
        <DetailRow label={FIELDS.target}>{target}</DetailRow>
        <DetailRow label={FIELDS.duration}>{MESSAGES.minutes(detail.durationMinutes)}</DetailRow>
        <DetailRow label={FIELDS.reward}>{detail.rewardDescription}</DetailRow>
        <DetailRow label={FIELDS.responseScreenshot}>
          <ImageGallery
            images={detail.responseScreenshot ? [detail.responseScreenshot] : []}
            caption={MESSAGES.screenshotCaption}
          />
        </DetailRow>
      </DetailSection>
      {detail.report.status === ReportStatus.PENDING_REVIEW && (
        <AdminReportDecision detail={detail} />
      )}
    </div>
  );
}

export function AdminReportDetailCard({ reportId }: { reportId: number | null }) {
  const detailQuery = useAdminReportDetail(reportId);
  let content;
  if (reportId === null) content = <EmptyState appearance="plain" {...MESSAGES.selectPrompt} />;
  else if (detailQuery.isPending) content = <LoadingSpinner label={MESSAGES.loading} />;
  else if (detailQuery.isError)
    content = (
      <EmptyState
        appearance="plain"
        title={UI_MESSAGES.emptyState.loadFailed.title}
        description={detailQuery.error.message}
        action={{ label: UI_MESSAGES.retry, onClick: () => void detailQuery.refetch() }}
      />
    );
  else
    content = (
      <>
        <header className="mb-5 flex flex-wrap items-center gap-2">
          <h2 className="text-title-sm font-semibold">{detailQuery.data.report.surveyTitle}</h2>
          <Badge
            className={cn(
              "h-5.5 rounded-[--spacing(1)] px-1.5 text-caption-lg font-medium",
              getAdminReportStatusTone(detailQuery.data.report.status),
            )}
          >
            {MESSAGES.statusLabels[detailQuery.data.report.status]}
          </Badge>
          <span className="text-label-sm text-foreground-tertiary">
            {formatReportNumber(detailQuery.data.report.reportId)}
          </span>
        </header>
        <ReportDetailBody key={detailQuery.data.report.reportId} detail={detailQuery.data} />
      </>
    );
  return (
    <section className="rounded-lg border border-line-subtle bg-background p-5">{content}</section>
  );
}
