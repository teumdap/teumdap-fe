"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ListReportsStatus } from "@/api/generated/models";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { AdminAccessDenied } from "@/features/admin/components/admin-gate";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminReportDetailCard } from "@/features/admin/components/reports/admin-report-detail";
import { AdminReportListCard } from "@/features/admin/components/reports/admin-report-list";
import { useAdminReportList } from "@/features/admin/hooks/use-admin-reports";
import { isAdminForbidden } from "@/features/admin/lib/admin-access";
import { ROUTES } from "@/lib/routes";

const SEARCH_DELAY_MS = 300;

function parseStatus(status: string | null): ListReportsStatus {
  return (
    Object.values(ListReportsStatus).find((value) => value === status) ?? ListReportsStatus.ALL
  );
}

function parseReportId(reportId: string | null) {
  const parsedId = Number(reportId);
  return Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : null;
}

/** @description 탭·검색어·선택한 신고를 주소에 두어 새로고침·뒤로가기에서도 유지한다. */
export function AdminReports() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const status = parseStatus(searchParams.get("status"));
  const keyword = searchParams.get("keyword") ?? "";
  const selectedReportId = parseReportId(searchParams.get("reportId"));
  const [searchText, setSearchText] = useState(keyword);
  // 목록 카드와 같은 쿼리라 요청은 한 번만 간다.
  const reportsQuery = useAdminReportList({ status, keyword });

  function replaceQuery(changes: Record<string, string | null>) {
    const nextParams = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) nextParams.set(key, value);
      else nextParams.delete(key);
    }
    const query = nextParams.toString();
    router.replace(query ? `${ROUTES.admin.reports}?${query}` : ROUTES.admin.reports, {
      scroll: false,
    });
  }

  useEffect(() => {
    // 입력할 때마다 목록을 다시 요청하지 않도록 잠시 멈춘 뒤 주소에 반영한다.
    if (searchText.trim() === keyword || pathname !== ROUTES.admin.reports) return;
    const timer = setTimeout(
      () => replaceQuery({ keyword: searchText.trim() || null }),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  });

  if (isAdminForbidden(reportsQuery.error)) return <AdminAccessDenied />;
  return (
    <>
      <AdminPageHeader {...ADMIN_MESSAGES.pages.reports} />
      <div className="flex flex-col gap-4">
        <AdminReportListCard
          filter={{ status, keyword }}
          searchText={searchText}
          selectedReportId={selectedReportId}
          onSelectStatus={(nextStatus) =>
            replaceQuery({ status: nextStatus === ListReportsStatus.ALL ? null : nextStatus })
          }
          onSearchChange={setSearchText}
          onSelectReport={(reportId) => replaceQuery({ reportId: String(reportId) })}
        />
        <AdminReportDetailCard reportId={selectedReportId} />
      </div>
    </>
  );
}
