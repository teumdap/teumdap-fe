"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  getTodayRecommendationsQueryKey,
  useHideRecommendation,
  useTodayRecommendations as useRecommendationsQuery,
} from "@/api/generated/endpoints/survey/survey";
import { type SurveyId } from "@/api/survey-response";
import { HOME_MESSAGES } from "@/features/home/home-messages";
import {
  excludeHiddenSurveys,
  type HomeRecommendations,
  parseHomeRecommendations,
} from "@/features/home/lib/home-recommendations";

const HIDE_UNDO_DURATION_MS = 3000;
// 디자인의 되돌리기 토스트(어두운 배경 + 브랜드색 글자 버튼). 전역 토스트 스타일을 이 토스트에서만 덮어쓴다.
const UNDO_TOAST_CLASS_NAMES = {
  toast:
    "rounded-lg! border-none! bg-inverse! py-1.5! pr-2! pl-4! text-inverse-foreground! backdrop-blur-[3px]",
  title: "px-0.5 py-1 text-body-md! font-normal! break-keep opacity-88",
  // 글자 버튼은 32px이지만 눌리는 영역은 위아래로 늘려 44px을 맞춘다.
  actionButton:
    "relative h-8! rounded-sm! bg-transparent! px-2! text-label-sm! font-medium! text-brand! after:absolute after:-inset-y-1.5 after:inset-x-0",
};

/**
 * @description 오늘의 추천과 숨기기. 숨기기 취소 API가 없어 토스트가 떠 있는 동안은 화면에서만 빼 두고,
 * 되돌리기 없이 토스트가 닫히면 숨기기를 요청한다. 탭을 그 사이 닫으면 요청하지 않아 다음 방문에 다시 보인다.
 */
export function useTodayRecommendations() {
  const queryClient = useQueryClient();
  const [pendingHiddenSurveyIds, setPendingHiddenSurveyIds] = useState<ReadonlySet<SurveyId>>(
    () => new Set(),
  );
  const hideMutation = useHideRecommendation<Error>({
    mutation: {
      retry: false,
      onMutate: () => queryClient.cancelQueries({ queryKey: getTodayRecommendationsQueryKey() }),
      onSuccess: async (response) => {
        parseHomeRecommendations(response);
        // 숨김 이전에 시작한 조회가 교체된 추천을 덮어쓰지 않도록 취소한다.
        await queryClient.cancelQueries({ queryKey: getTodayRecommendationsQueryKey() });
        queryClient.setQueryData(getTodayRecommendationsQueryKey(), response);
      },
      onError: (error) => toast.error(error.message),
    },
  });
  const recommendationsQuery = useRecommendationsQuery<HomeRecommendations, Error>({
    query: {
      select: parseHomeRecommendations,
      refetchOnMount: "always",
    },
  });
  const recommendations =
    recommendationsQuery.data &&
    excludeHiddenSurveys(recommendationsQuery.data, pendingHiddenSurveyIds);

  function showHiddenSurvey(surveyId: SurveyId) {
    setPendingHiddenSurveyIds((hiddenIds) => {
      const nextHiddenIds = new Set(hiddenIds);
      nextHiddenIds.delete(surveyId);
      return nextHiddenIds;
    });
  }

  function handleHideSurvey(surveyId: SurveyId) {
    if (pendingHiddenSurveyIds.has(surveyId)) return;
    setPendingHiddenSurveyIds((hiddenIds) => new Set(hiddenIds).add(surveyId));
    // 토스트는 되돌리기·자동 닫힘·밀어서 닫기 중 하나로 한 번만 끝난다.
    let isToastSettled = false;
    function confirmHideSurvey() {
      if (isToastSettled) return;
      isToastSettled = true;
      hideMutation.mutate({ surveyId }, { onSettled: () => showHiddenSurvey(surveyId) });
    }
    toast(HOME_MESSAGES.hidden, {
      duration: HIDE_UNDO_DURATION_MS,
      classNames: UNDO_TOAST_CLASS_NAMES,
      action: {
        label: HOME_MESSAGES.undoHide,
        onClick: () => {
          if (isToastSettled) return;
          isToastSettled = true;
          showHiddenSurvey(surveyId);
        },
      },
      onAutoClose: confirmHideSurvey,
      onDismiss: confirmHideSurvey,
    });
  }

  return {
    recommendationsQuery,
    recommendations,
    isHiding: hideMutation.isPending,
    handleHideSurvey,
  };
}
