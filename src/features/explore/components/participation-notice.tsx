import { toast } from "sonner";

/** @description C-03 참여 안내 토스트. 모양·아이콘은 전역 토스트 설정을 따른다 */
export function showParticipationNotice(message: string, tone: "error" | "warning" = "warning") {
  toast[tone](message);
}
