"use client";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import {
  getHelpTimeSummaryQueryKey,
  getListHelpTimeTransactionsQueryKey,
  getListReportsQueryKey,
  getListSeedResponsesQueryKey,
  getListSeedSurveysQueryKey,
  useCloseSeedSurvey,
  useListSeedResponses,
  useListSeedSurveys,
  useReclaimSeedResponse,
  useRegisterSeedSurvey,
  useSeedResponseScreenshot,
} from "@/api/generated/endpoints/admin/admin";
import { invalidateSurveyQueries } from "@/api/invalidate-survey-queries";
import { type ResponseId, type SurveyId } from "@/api/survey-response";
import { parseSeedResponses, parseSeedSurveys } from "@/features/admin/lib/admin-seed-survey";
import { parseScreenshotAccess } from "@/features/my-survey/lib/screenshot-url";

export function useAdminSeedSurveys(keyword = "") {
  // shortcut: 초기 시드 설문 수가 적어 전체 조회한다. 수백 건을 넘으면 페이지 조회로 전환한다.
  return useListSeedSurveys<ReturnType<typeof parseSeedSurveys>, Error>(
    { keyword, all: true },
    { query: { select: parseSeedSurveys, placeholderData: keepPreviousData } },
  );
}
export function useAdminSeedResponses(surveyId: SurveyId) {
  return useListSeedResponses<ReturnType<typeof parseSeedResponses>, Error>(surveyId, {
    query: { select: parseSeedResponses, staleTime: 0, refetchOnMount: "always" },
  });
}
export function useAdminSeedScreenshot(
  surveyId: SurveyId,
  responseId: ResponseId,
  hasScreenshot: boolean,
) {
  return useSeedResponseScreenshot<string | null, Error>(surveyId, responseId, {
    query: {
      enabled: hasScreenshot,
      select: parseScreenshotAccess,
      staleTime: 0,
      gcTime: 0,
      refetchOnMount: "always",
      retry: false,
    },
  });
}
export function useAdminSeedMutations() {
  const queryClient = useQueryClient();
  async function refreshSeedQueries(surveyId?: SurveyId) {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getListSeedSurveysQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getHelpTimeSummaryQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getListHelpTimeTransactionsQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() }),
      ...(surveyId === undefined
        ? []
        : [
            queryClient.invalidateQueries({ queryKey: getListSeedResponsesQueryKey(surveyId) }),
            invalidateSurveyQueries(queryClient, surveyId),
          ]),
    ]);
  }
  const registerMutation = useRegisterSeedSurvey<Error>({
    mutation: {
      retry: false,
      onSuccess: (response) => refreshSeedQueries(response.data?.surveyId),
    },
  });
  const closeMutation = useCloseSeedSurvey<Error>({
    mutation: {
      retry: false,
      onSettled: (_response, _error, { surveyId }) => refreshSeedQueries(surveyId),
    },
  });
  const reclaimMutation = useReclaimSeedResponse<Error>({
    mutation: {
      retry: false,
      onSettled: (_response, _error, { surveyId }) => refreshSeedQueries(surveyId),
    },
  });
  return { registerMutation, closeMutation, reclaimMutation };
}
