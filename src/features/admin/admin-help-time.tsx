"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_HELP_TIME_MESSAGES as MESSAGES } from "@/features/admin/admin-help-time-messages";
import { AdminAccessDenied } from "@/features/admin/components/admin-gate";
import { AdminHelpTimeSummary } from "@/features/admin/components/admin-help-time-summary";
import { AdminHelpTimeTable } from "@/features/admin/components/admin-help-time-table";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableToolbar } from "@/features/admin/components/admin-table-toolbar";
import {
  useAdminHelpTimeSummary,
  useAdminHelpTimeTransactions,
} from "@/features/admin/hooks/use-admin-help-time";
import { isAdminForbidden } from "@/features/admin/lib/admin-access";
import { HELP_TIME_COPY_COLUMNS } from "@/features/admin/lib/admin-help-time";
import { ROUTES } from "@/lib/routes";
import { UI_MESSAGES } from "@/lib/ui-messages";

export function AdminHelpTimeSkeleton() {
  return (
    <LoadingSkeleton label={MESSAGES.loading} className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-28 rounded-md" />
        <Skeleton className="h-28 rounded-md" />
      </div>
      <Skeleton className="h-64 rounded-lg" />
    </LoadingSkeleton>
  );
}

export function AdminHelpTime() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword") ?? "";
  const [search, setSearch] = useState({ keyword, text: keyword });
  if (search.keyword !== keyword) setSearch({ keyword, text: keyword });
  const searchText = search.keyword === keyword ? search.text : keyword;
  const summaryQuery = useAdminHelpTimeSummary();
  const transactionsQuery = useAdminHelpTimeTransactions(keyword);
  useEffect(() => {
    if (searchText.trim() === keyword) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (searchText.trim()) params.set("keyword", searchText.trim());
      router.replace(params.size ? `${ROUTES.admin.helpTime}?${params}` : ROUTES.admin.helpTime, {
        scroll: false,
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, keyword, router]);

  if (isAdminForbidden(summaryQuery.error) || isAdminForbidden(transactionsQuery.error))
    return <AdminAccessDenied />;
  const error = summaryQuery.error ?? transactionsQuery.error;
  const transactions = transactionsQuery.data ?? [];
  let content;
  if (error)
    content = (
      <EmptyState
        appearance="plain"
        title={UI_MESSAGES.emptyState.loadFailed.title}
        description={error.message}
        action={{
          label: UI_MESSAGES.retry,
          onClick: () => void Promise.all([summaryQuery.refetch(), transactionsQuery.refetch()]),
          disabled: summaryQuery.isFetching || transactionsQuery.isFetching,
        }}
      />
    );
  else if (summaryQuery.isPending || transactionsQuery.isPending)
    content = <AdminHelpTimeSkeleton />;
  else if (summaryQuery.data)
    content = (
      <div className="flex flex-col gap-8">
        <AdminHelpTimeSummary summary={summaryQuery.data} />
        <section
          className="flex flex-col gap-4"
          aria-label={MESSAGES.listTitle}
          aria-busy={transactionsQuery.isFetching}
        >
          <AdminTableToolbar
            title={MESSAGES.listTitle}
            search={{
              text: searchText,
              placeholder: MESSAGES.searchPlaceholder,
              onSearchChange: (text) => setSearch({ keyword, text }),
            }}
            columns={HELP_TIME_COPY_COLUMNS}
            rows={transactionsQuery.isFetching || searchText.trim() !== keyword ? [] : transactions}
          />
          {transactions.length ? (
            <AdminHelpTimeTable transactions={transactions} />
          ) : (
            <EmptyState appearance="plain" title={MESSAGES.empty} description="" />
          )}
          <p className="text-caption-lg text-foreground-secondary">{MESSAGES.notice}</p>
        </section>
      </div>
    );
  return (
    <>
      <AdminPageHeader title={MESSAGES.title} description={MESSAGES.description} />
      {content}
    </>
  );
}
