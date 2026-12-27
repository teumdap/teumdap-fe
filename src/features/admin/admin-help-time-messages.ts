export const ADMIN_HELP_TIME_MESSAGES = {
  title: "도움 시간",
  description:
    "시스템 계정을 포함한 모든 계정의 잔액과 모든 설문별 보관 시간을 더한 합계가 0인지 확인하고, 시스템 계정(틈답)이 움직인 내역을 봅니다.",
  totalLabel: "전체 합계 (모든 계정 잔액 + 설문별 보관 시간)",
  systemLabel: "시스템 계정 잔액 (틈답)",
  balanced: "0입니다 · 정상",
  unbalanced: "0이 아닙니다 · 오류",
  warning: "합계가 0이 아닙니다. 개발자에게 DB 확인을 요청해 주세요.",
  unlimited: "마이너스 한도 없음",
  listTitle: "시스템 계정 내역",
  searchPlaceholder: "닉네임 검색",
  loading: "도움 시간 내역을 불러오는 중이에요",
  empty: "도움 시간 내역이 없어요",
  notice:
    "종류는 시스템이 시간을 옮길 때마다 정해 둔 이름으로 자동으로 적히며, 운영진이 직접 적지 않습니다. 일반 사용자끼리 오간 내역은 이 화면에 보이지 않습니다.",
  columns: { createdAt: "일시", type: "종류", from: "보낸 곳", to: "받은 곳", minutes: "시간(분)" },
} as const;
