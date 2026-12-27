export const NOTIFICATION_MESSAGES = {
  title: "알림",
  loading: "알림을 불러오고 있어요",
  empty: "받은 알림이 없어요",
  loadMore: "더 보기",
  listLabel: "알림 목록",
  unread: "안 읽음",
  permissionDenied: "브라우저 설정에서 알림을 허용해 주세요",
  types: {
    NEW_SURVEY_RESPONSE: {
      title: "새 응답이 도착했어요",
      body: (surveyTitle: string) => `‘${surveyTitle}’ 설문에 응답 1건이 들어왔어요.`,
    },
    SURVEY_GOAL_REACHED: {
      title: "모집이 완료됐어요",
      body: () => "목표 인원이 모두 채워져 설문이 마감됐어요.",
    },
    RESPONSE_RECLAIMED: {
      title: "도움 시간이 회수됐어요 🚨",
      body: () => "신고 처리로 응답 1건의 도움 시간이 회수됐어요.",
    },
    REPORT_ACCEPTED: {
      title: "신고 처리 결과가 나왔어요 🚨",
      body: () => "신고가 인정되어 도움 시간이 돌아왔어요.",
    },
    REPORT_REJECTED: {
      title: "신고 처리 결과가 나왔어요 🚨",
      body: () => "신고가 반려됐어요.",
    },
    REPORT_CANCELED: {
      title: "신고가 취소됐어요 🚨",
      body: () => "응답자의 이의 제기가 인정돼 돌려받은 시간이 차감됐어요.",
    },
    SIGNUP_BONUS_EXPIRING: {
      title: "신규 가입 혜택이 곧 끝나요",
      body: (days: number) => `남은 혜택 시간이 ${days}일 뒤에 사라져요.`,
    },
  },
  time: {
    justNow: "방금 전",
    minutesAgo: (minutes: number) => `${minutes}분 전`,
    hoursAgo: (hours: number) => `${hours}시간 전`,
    yesterday: "어제",
    sameYear: (month: number, day: number) => `${month}월 ${day}일`,
    otherYear: (year: number, month: number, day: number) => `${year}년 ${month}월 ${day}일`,
  },
} as const;
