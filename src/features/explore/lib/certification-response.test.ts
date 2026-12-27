import { expect, test } from "bun:test";
import { isFirstConfirmedResponse, parseCertificationResult } from "./certification-response";

test("미인정도 정상 제출 결과로 파싱하고 지급량 누락은 오류", () => {
  expect(
    parseCertificationResult({
      data: {
        responseId: 2,
        status: "REJECTED",
        paidMinutes: 0,
        rejectionReason: "SLOT_UNAVAILABLE",
      },
    }),
  ).toMatchObject({ status: "REJECTED", paidMinutes: 0 });
  expect(() =>
    parseCertificationResult({ data: { responseId: 2, status: "CONFIRMED" } }),
  ).toThrow();
});

test("확정 응답 수가 1일 때만 첫 응답", () => {
  // 서버는 rejectionReason을 null로 보내지만 생성 타입은 undefined만 허용한다.
  const isFirst = (data: Record<string, unknown>) =>
    isFirstConfirmedResponse(
      parseCertificationResult({ data } as Parameters<typeof parseCertificationResult>[0]),
    );
  const confirmed = { responseId: 2, status: "CONFIRMED", paidMinutes: 5, rejectionReason: null };
  expect(isFirst({ ...confirmed, confirmedResponseCount: 1 })).toBe(true);
  expect(isFirst({ ...confirmed, confirmedResponseCount: 2 })).toBe(false);
  expect(isFirst(confirmed)).toBe(false);
  expect(
    isFirst({
      ...confirmed,
      status: "REJECTED",
      paidMinutes: 0,
      rejectionReason: "SLOT_UNAVAILABLE",
      confirmedResponseCount: 1,
    }),
  ).toBe(false);
});
