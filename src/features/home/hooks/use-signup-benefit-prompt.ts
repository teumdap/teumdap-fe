"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDetail } from "@/api/generated/endpoints/survey/survey";
import {
  getMeQueryKey,
  useDismissSignupBenefitModal,
  useMe,
} from "@/api/generated/endpoints/user/user";
import { type BaseResponseSurveyDetailResponse } from "@/api/generated/models";
import { getSignupBenefitPromptSurveyId } from "@/features/home/lib/signup-benefit";
import { ROUTES } from "@/lib/routes";

// [참여하기] 뒤 홈으로 돌아올 때마다 다시 뜨지 않게 이 탭에서는 한 번만 띄운다.
const CLOSED_IN_SESSION_KEY = "teumdap:signup-benefit-prompt-closed";

function readClosedInSession() {
  try {
    return sessionStorage.getItem(CLOSED_IN_SESSION_KEY) === "closed";
  } catch {
    return false;
  }
}

function storeClosedInSession() {
  try {
    sessionStorage.setItem(CLOSED_IN_SESSION_KEY, "closed");
  } catch {
    // 저장이 막힌 환경에서는 이 화면 상태로만 닫는다.
  }
}

function selectPayMinutes(response: BaseResponseSurveyDetailResponse) {
  const payMinutes = response?.data?.payMinutes;
  return typeof payMinutes === "number" && payMinutes > 0 ? payMinutes : null;
}

/** @description 홈 가입 혜택 모달(M-03). 노출 여부는 서버 값으로만 판단하고 [나중에]는 서버에 기록한다 */
export function useSignupBenefitPrompt() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isClosed, setClosed] = useState(readClosedInSession);
  const surveyIdQuery = useMe({ query: { select: getSignupBenefitPromptSurveyId } });
  const surveyId = surveyIdQuery.data ?? null;
  const payMinutesQuery = useDetail(surveyId ?? 0, {
    query: { enabled: surveyId !== null && !isClosed, select: selectPayMinutes },
  });
  const dismissMutation = useDismissSignupBenefitModal({
    mutation: {
      retry: false,
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getMeQueryKey() }),
    },
  });
  const payMinutes = payMinutesQuery.data ?? null;
  const prompt =
    !isClosed && surveyId !== null && payMinutes !== null ? { surveyId, payMinutes } : null;

  function closePrompt() {
    storeClosedInSession();
    setClosed(true);
  }

  function handleJoinSignupBenefitSurvey() {
    if (!prompt) return;
    closePrompt();
    router.push(ROUTES.surveyDetail(prompt.surveyId));
  }

  function handlePostponeSignupBenefit() {
    closePrompt();
    // 기록에 실패해도 이 탭에서는 닫혀 있고, 다음 접속에 다시 보일 뿐이라 따로 안내하지 않는다.
    dismissMutation.mutate();
  }

  return { prompt, handleJoinSignupBenefitSurvey, handlePostponeSignupBenefit };
}
