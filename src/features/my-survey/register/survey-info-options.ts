import { SurveyCreateRequestMethod, SurveyCreateRequestPurpose } from "@/api/generated/models";

export const SURVEY_PURPOSE_OPTIONS = [
  { value: SurveyCreateRequestPurpose.SCHOOL_ASSIGNMENT, label: "학교 과제" },
  { value: SurveyCreateRequestPurpose.ACADEMIC_RESEARCH, label: "학위·학술 연구" },
  {
    value: SurveyCreateRequestPurpose.CONTEST_ACTIVITY_OR_CAREER,
    label: "공모전·대외활동·취업 준비",
  },
  {
    value: SurveyCreateRequestPurpose.STARTUP_MARKET_OR_CONSUMER_RESEARCH,
    label: "창업·시장·소비자 조사",
  },
  { value: SurveyCreateRequestPurpose.OTHER, label: "기타" },
] as const;

export const SURVEY_FORMAT_OPTIONS = [
  { value: SurveyCreateRequestMethod.MULTIPLE_CHOICE, label: "선택형 (객관식 위주)" },
  { value: SurveyCreateRequestMethod.OPEN_ENDED, label: "서술형 (주관식·장문 위주)" },
  { value: SurveyCreateRequestMethod.PARTICIPATORY, label: "체험형 (서비스 사용 후 응답)" },
  { value: SurveyCreateRequestMethod.EXPERIMENT_OR_TASK, label: "실험형 (영상·상황 제시 후 응답)" },
  { value: SurveyCreateRequestMethod.OTHER, label: "기타" },
] as const;

export const ETC_OPTION_VALUE = SurveyCreateRequestPurpose.OTHER;
