import { expect, test } from "bun:test";
import {
  formatReportNumber,
  getAdminReportReasonLabel,
  getProcessingResult,
  parseAdminReportList,
  toDecisionRequest,
} from "./admin-report";

const item = {
  reportId: 412,
  reportedAt: "2026-12-11T09:12:00+09:00",
  status: "PENDING_REVIEW",
  surveyId: 3,
  surveyTitle: "대학생 스마트폰 사용 습관",
  reporterNickname: "하늘별",
  respondentNickname: "별빛",
  reason: "CARELESS_ANSWER",
} as const;

test("신고 번호는 R-와 4자리, 사유는 선택지 문구이고 기타는 직접 입력", () => {
  expect(formatReportNumber(412)).toBe("R-0412");
  expect(formatReportNumber(12345)).toBe("R-12345");
  expect(getAdminReportReasonLabel(item)).toBe("불성실하게 답했어요");
  expect(getAdminReportReasonLabel({ reason: "OTHER", reasonOther: "링크가 열리지 않음" })).toBe(
    "링크가 열리지 않음",
  );
});

test("반려 요청에는 설명을 넣지 않고 회수는 공백을 뺀 설명만", () => {
  expect(toDecisionRequest("REJECT", "설명")).toEqual({ decision: "REJECT" });
  expect(toDecisionRequest("RECLAIM", "  설명  ")).toEqual({
    decision: "RECLAIM",
    explanation: "설명",
  });
  expect(toDecisionRequest("RECLAIM", "   ")).toEqual({ decision: "RECLAIM" });
});

test("목록 파싱과 처리 결과 문구", () => {
  const list = parseAdminReportList({
    data: { content: [item], hasNext: false, counts: { all: 1, pendingReview: 1, completed: 0 } },
  });
  expect(list.content[0]?.reportId).toBe(412);
  expect(() =>
    parseAdminReportList({ data: { content: [{ ...item, reportId: undefined }] } }),
  ).toThrow();
  const detail = {
    report: { ...item, status: "RECLAIMED" as const },
    durationMinutes: 8,
    externalUrl: "https://forms.example.com/a",
    evidenceImages: [],
    processing: { reclaimedMinutes: 8 },
  };
  expect(getProcessingResult(detail)).toBe("회수 · 회수한 시간 8분을 등록자에게 반환 완료");
  expect(getProcessingResult({ ...detail, report: item })).toBeNull();
});
