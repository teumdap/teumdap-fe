"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { type SurveyId } from "@/api/survey-response";
import { consumeExternalSurveyReturn } from "@/features/explore/lib/external-survey-navigation";

export function useReturnFromExternalSurvey(surveyId: SurveyId, certificationRoute: string) {
  const router = useRouter();
  useEffect(() => {
    function handleReturnFromSurvey() {
      if (consumeExternalSurveyReturn(surveyId)) router.push(certificationRoute);
    }
    function handleReturnToTab() {
      if (document.visibilityState === "visible") handleReturnFromSurvey();
    }
    handleReturnFromSurvey();
    // 같은 탭에서 뒤로 가기로 돌아오면 pageshow, 새 창에서 설문을 마치고 이 탭으로 돌아오면 visibilitychange
    window.addEventListener("pageshow", handleReturnFromSurvey);
    document.addEventListener("visibilitychange", handleReturnToTab);
    return () => {
      window.removeEventListener("pageshow", handleReturnFromSurvey);
      document.removeEventListener("visibilitychange", handleReturnToTab);
    };
  }, [surveyId, certificationRoute, router]);
}
