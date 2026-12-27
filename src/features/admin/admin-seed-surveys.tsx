"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { ADMIN_SEED_MESSAGES as MESSAGES } from "@/features/admin/admin-seed-messages";
import { AdminAccessDenied } from "@/features/admin/components/admin-gate";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableToolbar } from "@/features/admin/components/admin-table-toolbar";
import { useSurveyTargetOptions } from "@/features/admin/hooks/use-admin-reports";
import { useAdminSeedSurveys } from "@/features/admin/hooks/use-admin-seed-surveys";
import { isAdminForbidden } from "@/features/admin/lib/admin-access";
import { formatAdminDateTime } from "@/features/admin/lib/admin-report";
import {
  getSeedCopyColumns,
  getSeedTargetSummary,
  getSeedTypeLabel,
} from "@/features/admin/lib/admin-seed-survey";
import { ROUTES } from "@/lib/routes";
import { UI_MESSAGES } from "@/lib/ui-messages";

export function AdminSeedSurveys() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword") ?? "";
  const [search, setSearch] = useState({ keyword, text: keyword });
  const searchText = search.keyword === keyword ? search.text : keyword;
  const surveysQuery = useAdminSeedSurveys(keyword);
  const optionsQuery = useSurveyTargetOptions();
  useEffect(() => {
    if (searchText.trim() === keyword) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (searchText.trim()) params.set("keyword", searchText.trim());
      router.replace(
        params.size ? `${ROUTES.admin.seedSurveys}?${params}` : ROUTES.admin.seedSurveys,
        { scroll: false },
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, keyword, router]);
  const error = surveysQuery.error ?? optionsQuery.error;
  if (isAdminForbidden(error)) return <AdminAccessDenied />;
  const surveys = surveysQuery.data ?? [];
  const options = optionsQuery.data;
  let content;
  if (surveysQuery.isPending || optionsQuery.isPending)
    content = <LoadingSpinner label={MESSAGES.loading} />;
  else if (error)
    content = (
      <EmptyState
        appearance="plain"
        title={UI_MESSAGES.emptyState.loadFailed.title}
        description={error.message}
        action={{
          label: UI_MESSAGES.retry,
          onClick: () => void Promise.all([surveysQuery.refetch(), optionsQuery.refetch()]),
        }}
      />
    );
  else if (!surveys.length)
    content = <EmptyState appearance="plain" title={MESSAGES.empty} description="" />;
  else if (options)
    content = (
      <div className="overflow-hidden rounded-lg border border-line-subtle">
        <Table aria-label={MESSAGES.listTitle}>
          <TableHeader className="bg-(--background-neutral-secondary)">
            <TableRow>
              {Object.entries(MESSAGES.columns).map(([column, label]) => (
                <TableHead
                  key={column}
                  className={
                    column.endsWith("Count") || column === "durationMinutes"
                      ? "text-right"
                      : undefined
                  }
                >
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {surveys.map((survey) => (
              <TableRow
                key={survey.surveyId}
                className="cursor-pointer"
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest("a")) return;
                  router.push(ROUTES.admin.seedSurvey(survey.surveyId));
                }}
              >
                <TableCell>{formatAdminDateTime(survey.createdAt)}</TableCell>
                <TableCell>{getSeedTypeLabel(survey.surveyType)}</TableCell>
                <TableCell>
                  <Link
                    className="block max-w-60 truncate hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    href={ROUTES.admin.seedSurvey(survey.surveyId)}
                    title={survey.title}
                  >
                    {survey.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <a
                    href={survey.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block max-w-60 truncate text-info underline"
                    title={survey.externalUrl}
                  >
                    {survey.externalUrl}
                  </a>
                </TableCell>
                <TableCell className="text-right tabular-nums">{survey.durationMinutes}</TableCell>
                <TableCell className="max-w-48 whitespace-normal">
                  {getSeedTargetSummary(survey, options)}
                </TableCell>
                <TableCell className="text-right tabular-nums">{survey.targetCount}</TableCell>
                <TableCell className="text-right tabular-nums">{survey.confirmedCount}</TableCell>
                <TableCell className="text-right tabular-nums">{survey.inProgressCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  return (
    <>
      <AdminPageHeader
        title={ADMIN_MESSAGES.pages.seedSurveys.title}
        description={MESSAGES.description}
      />
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Link
          href={ROUTES.admin.seedSurveyRegister}
          className={buttonVariants({ size: "sm", className: "rounded-sm text-label-sm" })}
        >
          {MESSAGES.register}
        </Link>
        <p className="text-body-sm text-foreground-secondary">{MESSAGES.systemNotice}</p>
      </div>
      <section aria-busy={surveysQuery.isFetching} className="flex flex-col gap-3">
        <AdminTableToolbar
          title={MESSAGES.listTitle}
          search={{
            text: searchText,
            placeholder: MESSAGES.search,
            onSearchChange: (text) => setSearch({ keyword, text }),
          }}
          columns={options ? getSeedCopyColumns(options) : []}
          rows={surveysQuery.isError || surveysQuery.isPlaceholderData ? [] : surveys}
        />
        {content}
        <p className="text-caption-lg text-foreground-secondary">{MESSAGES.listNotice}</p>
      </section>
    </>
  );
}
