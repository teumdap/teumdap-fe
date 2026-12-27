import { expect, test } from "bun:test";
import { type ProfileOptions } from "@/components/domain/profile-form/profile-options-schema";
import { createTableTsv } from "@/features/admin/lib/table-copy";
import {
  getSeedCopyColumns,
  getSeedTypeLabel,
  parseSeedPublished,
  parseSeedResponses,
  parseSeedSurveys,
  seedReclaimSchema,
} from "./admin-seed-survey";

const survey = {
  surveyId: 11,
  surveyType: "SIGNUP_BENEFIT",
  createdAt: "2026-12-27 09:30",
  title: "가입\t설문",
  externalUrl: "https://example.com/survey",
  durationMinutes: 3,
  target: { conditions: {} },
  targetCount: 30,
  confirmedCount: 0,
  inProgressCount: 2,
} as const;
const options: ProfileOptions = {
  genders: [],
  occupations: [],
  fields: [],
  regions: [],
  householdCompositions: [],
  householdSizes: [],
  maritalStatuses: [],
  childrenCounts: [],
  petExperiences: [],
  petTypes: [],
  driverLicenses: [],
};

test("시드 유형과 목록 TSV의 순서·대상·0명 보존", () => {
  expect(getSeedTypeLabel("SIGNUP_BENEFIT")).toBe("가입 혜택");
  expect(getSeedTypeLabel("CIRCULATION_SEED")).toBe("순환");
  expect(getSeedTypeLabel("GENERAL")).toBe("일반");
  const rows = parseSeedSurveys({ data: { content: [survey] } });
  expect(createTableTsv(getSeedCopyColumns(options), rows)).toBe(
    "등록 일시\t유형\t제목\t설문 링크\t소요(분)\t대상\t목표 인원\t확정 인원\t진행 중 인원\n2026-12-27 09:30\t가입 혜택\t가입 설문\thttps://example.com/survey\t3\t누구나\t30\t0\t2",
  );
});
test("회수 사유의 공백·길이를 검증하고 양끝 공백만 제거", () => {
  for (const reason of ["", " \n\t ", "가".repeat(251)])
    expect(seedReclaimSchema.safeParse({ reason }).success).toBe(false);
  expect(seedReclaimSchema.parse({ reason: "  불성실한\n답변  " })).toEqual({
    reason: "불성실한\n답변",
  });
  expect(seedReclaimSchema.safeParse({ reason: "가".repeat(250) }).success).toBe(true);
});
test("목록의 위험 URL과 누락 필드를 거절", () => {
  expect(() =>
    parseSeedSurveys({ data: { content: [{ ...survey, externalUrl: "javascript:alert(1)" }] } }),
  ).toThrow();
  expect(() =>
    parseSeedSurveys({ data: { content: [{ ...survey, targetCount: undefined }] } }),
  ).toThrow();
  expect(parseSeedSurveys({ data: { content: [] } })).toEqual([]);
});
test("등록 후 시스템 마이너스 잔액을 허용하고 차감 시간 누락 거절", () => {
  expect(
    parseSeedPublished({ data: { surveyId: 11, chargedMinutes: 90, systemBalanceAfter: -300 } })
      .systemBalanceAfter,
  ).toBe(-300);
  expect(() => parseSeedPublished({ data: { surveyId: 11, systemBalanceAfter: -300 } })).toThrow();
});
test("어드민 메타데이터와 기존 받은 응답 모델을 함께 검증", () => {
  const response = {
    registeredBy: "운영진",
    registeredAt: "2026-12-27T00:30:00Z",
    closedBy: null,
    closedAt: null,
    received: {
      surveyId: 11,
      title: "설문",
      durationMinutes: 3,
      status: "OPEN",
      recruitment: { targetCount: 30, confirmedCount: 1, inProgressCount: 2, remainingCount: 27 },
      responses: [
        {
          responseId: 5,
          nickname: "응답자",
          submittedAt: "2026-12-27T01:00:00Z",
          newResponse: true,
          screenshotUrl: null,
          canReport: false,
          reportId: null,
        },
      ],
    },
  } as const;
  // API 선택 필드는 런타임 null도 허용한다.
  const parsed = parseSeedResponses(JSON.parse(JSON.stringify({ data: response })));
  expect(parsed.received.responses[0].canReport).toBe(false);
  expect(parsed.closedAt).toBeNull();
  expect(() => parseSeedResponses({ data: { registeredAt: response.registeredAt } })).toThrow();
});
