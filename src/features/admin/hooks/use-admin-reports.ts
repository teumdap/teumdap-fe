"use client";

import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import {
  getListReportsQueryKey,
  getReportDetail1QueryKey,
  useDecideReport,
  useListReports,
  useReportDetail1,
} from "@/api/generated/endpoints/admin/admin";
import { useProfileOptions } from "@/api/generated/endpoints/user/user";
import { type ListReportsStatus } from "@/api/generated/models";
import {
  type ProfileOptions,
  parseProfileOptions,
} from "@/components/domain/profile-form/profile-options-schema";
import {
  type AdminReportDetail,
  type AdminReportList,
  parseAdminReportDetail,
  parseAdminReportList,
} from "@/features/admin/lib/admin-report";

export type AdminReportFilter = { status: ListReportsStatus; keyword: string };

export function useAdminReportList({ status, keyword }: AdminReportFilter) {
  // shortcut: 출시 초기 신고 수가 적어 전체를 한 번에 받는다. 수백 건을 넘으면 page·size 조회로 바꾼다.
  return useListReports<AdminReportList, Error>(
    { status, keyword, all: true },
    { query: { select: parseAdminReportList, placeholderData: keepPreviousData } },
  );
}

export function useAdminReportDetail(reportId: number | null) {
  return useReportDetail1<AdminReportDetail, Error>(reportId ?? 0, {
    // 증거·인증 이미지가 만료되는 서명 URL이라 열 때마다 다시 받는다.
    query: {
      enabled: reportId !== null,
      select: parseAdminReportDetail,
      staleTime: 0,
      refetchOnMount: "always",
    },
  });
}

export function useSurveyTargetOptions() {
  return useProfileOptions<ProfileOptions, Error>({ query: { select: parseProfileOptions } });
}

export function useReportDecision() {
  const queryClient = useQueryClient();
  return useDecideReport<Error>({
    mutation: {
      retry: false,
      onSettled: (_response, _error, { reportId }) =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() }),
          queryClient.invalidateQueries({ queryKey: getReportDetail1QueryKey(reportId) }),
        ]),
    },
  });
}
