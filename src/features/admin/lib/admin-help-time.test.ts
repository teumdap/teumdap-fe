import { describe, expect, test } from "bun:test";
import {
  formatAdminMinutes,
  getHelpTimeTypeLabel,
  HELP_TIME_COPY_COLUMNS,
  parseAdminHelpTimeSummary,
  parseAdminHelpTimeTransactions,
} from "@/features/admin/lib/admin-help-time";
import { createTableTsv } from "@/features/admin/lib/table-copy";

const transaction = {
  createdAt: "2026-12-11 09:31",
  type: "SIGNUP_BENEFIT",
  typeName: "신규 가입 혜택 지급",
  from: "틈답(시스템)",
  to: "새싹봄",
  minutes: 15,
};

describe("어드민 도움 시간", () => {
  test("서버 종류 이름을 우선하고 미정인 종류는 코드 그대로 표시한다", () => {
    expect(getHelpTimeTypeLabel(transaction)).toBe("신규 가입 혜택 지급");
    expect(getHelpTimeTypeLabel({ type: "NEW_TYPE", typeName: null })).toBe("NEW_TYPE");
    expect(getHelpTimeTypeLabel({ type: "NEW_TYPE" })).toBe("NEW_TYPE");
    expect(getHelpTimeTypeLabel({ type: "NEW_TYPE", typeName: "" })).toBe("NEW_TYPE");
  });
  test("음수 기호와 천 단위 구분, 분 단위를 표시한다", () => {
    expect(formatAdminMinutes(-1185)).toBe("−1,185분");
    expect(formatAdminMinutes(0)).toBe("0분");
    expect(formatAdminMinutes(-0)).toBe("0분");
    expect(formatAdminMinutes(200)).toBe("200분");
  });
  test("서버 balanced 판정을 다시 계산하지 않고 음수 잔액을 허용한다", () => {
    const summary = { totalMinutes: 0, systemBalanceMinutes: -185, balanced: false };
    expect(parseAdminHelpTimeSummary({ data: summary })).toEqual(summary);
    expect(() => parseAdminHelpTimeSummary({ data: { totalMinutes: 0 } })).toThrow("UNKNOWN_ERROR");
    expect(() =>
      parseAdminHelpTimeSummary({ data: { ...summary, totalMinutes: Infinity } }),
    ).toThrow("UNKNOWN_ERROR");
  });
  test("누락·잘못된 날짜·음수 이동량을 거절하고 빈 내역을 허용한다", () => {
    expect(parseAdminHelpTimeTransactions({ data: { content: [] } })).toEqual([]);
    expect(parseAdminHelpTimeTransactions({ data: { content: [transaction] } })).toEqual([
      transaction,
    ]);
    for (const invalidTransaction of [
      {},
      { ...transaction, createdAt: "잘못된 날짜" },
      { ...transaction, minutes: -1 },
    ]) {
      expect(() =>
        parseAdminHelpTimeTransactions({ data: { content: [invalidTransaction] } }),
      ).toThrow("UNKNOWN_ERROR");
    }
    expect(() => parseAdminHelpTimeTransactions({})).toThrow("UNKNOWN_ERROR");
  });
  test("API의 null 종류 이름도 허용한다", () => {
    const response = JSON.parse(
      JSON.stringify({ data: { content: [{ ...transaction, typeName: null }] } }),
    );
    const [parsed] = parseAdminHelpTimeTransactions(response);
    expect(parsed?.typeName).toBeNull();
    expect(parsed && getHelpTimeTypeLabel(parsed)).toBe("SIGNUP_BENEFIT");
  });
  test("표와 같은 열 순서로 시간은 숫자로 복사한다", () => {
    expect(createTableTsv(HELP_TIME_COPY_COLUMNS, [transaction])).toBe(
      "일시\t종류\t보낸 곳\t받은 곳\t시간(분)\n2026-12-11 09:31\t신규 가입 혜택 지급\t틈답(시스템)\t새싹봄\t15",
    );
  });
});
