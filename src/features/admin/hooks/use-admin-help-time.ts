"use client";

import { keepPreviousData } from "@tanstack/react-query";
import {
  useHelpTimeSummary,
  useListHelpTimeTransactions,
} from "@/api/generated/endpoints/admin/admin";
import {
  parseAdminHelpTimeSummary,
  parseAdminHelpTimeTransactions,
} from "@/features/admin/lib/admin-help-time";

export function useAdminHelpTimeSummary() {
  return useHelpTimeSummary<ReturnType<typeof parseAdminHelpTimeSummary>, Error>({
    query: { select: parseAdminHelpTimeSummary },
  });
}

export function useAdminHelpTimeTransactions(keyword: string) {
  // shortcut: 초기 내역은 전체 조회한다. 수백 건을 넘으면 page·size 조회로 전환한다.
  return useListHelpTimeTransactions<ReturnType<typeof parseAdminHelpTimeTransactions>, Error>(
    { keyword, all: true },
    { query: { select: parseAdminHelpTimeTransactions, placeholderData: keepPreviousData } },
  );
}
