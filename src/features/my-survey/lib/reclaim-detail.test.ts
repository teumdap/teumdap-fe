import { expect, test } from "bun:test";
import { getReclaimPresentation, parseReclaimDetail } from "./reclaim-detail";

test("회수 안내는 회수 시간 문구, 취소면 취소 문구", () => {
  expect(getReclaimPresentation({ status: "RECLAIMED", reclaimedMinutes: 10 })).toMatchObject({
    notice: "신고로 도움 시간 10분이 회수되었어요",
    badge: "회수",
  });
  expect(getReclaimPresentation({ status: "RECLAIMED" }).notice).toBe(
    "신고로 도움 시간이 회수되었어요",
  );
  expect(getReclaimPresentation({ status: "CANCELED", reclaimedMinutes: 10 }).isCanceled).toBe(
    true,
  );
});

test("응답자 신고 상세 파싱", () => {
  const data = {
    reportId: 11,
    status: "RECLAIMED",
    reportedAt: "2026-11-14T22:10:00+09:00",
    surveyTitle: "설문 제목",
    submittedAt: "2026-11-14T20:41:00+09:00",
    reclaimedMinutes: 10,
    reason: "CARELESS_ANSWER",
    explanation: "같은 번호를 연속으로 답했어요.",
  } as const;
  expect(parseReclaimDetail({ data }).explanation).toBe("같은 번호를 연속으로 답했어요.");
  expect(() => parseReclaimDetail({ data: { ...data, surveyTitle: "" } })).toThrow();
});
