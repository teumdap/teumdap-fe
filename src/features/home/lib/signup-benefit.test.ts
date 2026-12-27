import { expect, test } from "bun:test";
import { getSignupBenefitPromptSurveyId } from "./signup-benefit";

const eligible = {
  signupBenefitReceived: false,
  signupBenefitSurveyId: 12,
  signupBenefitModalDismissedAt: null,
};

test("혜택 미수령·나중에 미선택·참여 설문 있음일 때만 설문 id", () => {
  expect(getSignupBenefitPromptSurveyId({ data: eligible })).toBe(12);
  expect(
    getSignupBenefitPromptSurveyId({ data: { ...eligible, signupBenefitReceived: true } }),
  ).toBeNull();
  expect(
    getSignupBenefitPromptSurveyId({
      data: { ...eligible, signupBenefitModalDismissedAt: "2026-12-27T10:00:00+09:00" },
    }),
  ).toBeNull();
  expect(
    getSignupBenefitPromptSurveyId({ data: { ...eligible, signupBenefitSurveyId: null } }),
  ).toBeNull();
  expect(getSignupBenefitPromptSurveyId({ data: { nickname: "김지수" } })).toBeNull();
});
