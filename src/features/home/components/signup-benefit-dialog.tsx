"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { HOME_MESSAGES } from "@/features/home/home-messages";
import { useSignupBenefitPrompt } from "@/features/home/hooks/use-signup-benefit-prompt";

const MESSAGES = HOME_MESSAGES.signupBenefit;

export function SignupBenefitDialog() {
  const { prompt, handleJoinSignupBenefitSurvey, handlePostponeSignupBenefit } =
    useSignupBenefitPrompt();
  return (
    <AlertDialog
      open={prompt !== null}
      onOpenChange={(open) => !open && handlePostponeSignupBenefit()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="whitespace-pre-line">
            {prompt && MESSAGES.title(prompt.payMinutes)}
          </AlertDialogTitle>
          <AlertDialogDescription>{MESSAGES.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="grid-cols-1">
          <AlertDialogAction type="button" size="lg" onClick={handleJoinSignupBenefitSurvey}>
            {MESSAGES.join}
          </AlertDialogAction>
          <AlertDialogCancel variant="secondary" size="lg">
            {MESSAGES.later}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
