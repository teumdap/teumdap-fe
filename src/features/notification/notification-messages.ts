export const NOTIFICATION_MESSAGES = {
  title: "알림",
  loading: "알림을 불러오고 있어요",
  empty: "받은 알림이 없어요",
  loadMore: "더 보기",
  listLabel: "알림 목록",
  unread: "안 읽음",
  firstResponsePrompt: {
    title: "첫 설문 응답을 축하해요!",
    descriptionBefore: "이제 ",
    descriptionStrong: "틈답을 홈 화면에 추가",
    descriptionAfter: "해 보세요.\n앱처럼 바로 들어오고, 응답 알림도 실시간으로 받을 수 있어요.",
    addApp: "추가하기",
    later: "나중에",
    laterNotice: "마이페이지에서 언제든 추가 방법을 확인할 수 있어요",
  },
  guide: {
    addSteps: {
      title: "틈답을 홈 화면에 앱으로 추가하세요",
      steps: [
        { before: "Safari나 Chrome의 ", strong: "“공유 버튼”", after: " 누르기" },
        { before: "", strong: "“홈 화면에 추가”", after: " 선택" },
        { before: "", strong: "“추가 버튼”", after: " 누르기" },
      ],
      addKey: "추가",
    },
    openApp: {
      title: "추가한 틈답 앱을 열어 주세요",
      app: "앱",
      note: "*아이폰은 바탕화면에 생긴 틈답 앱을 눌러 들어와야 알림을 켤 수 있어요",
    },
    enable: {
      title: "이제 알림을 켜 주세요",
      description: "내 설문에 응답이 오면 실시간으로 알려드릴게요.",
      previewTitle: "새 응답이 도착했어요",
      previewBody: "내 설문에 응답 1건이 들어왔어요.",
      previewTime: "지금",
      submit: "알림 받기",
    },
    denied: {
      title: "휴대폰 알림이 꺼져 있어요",
      description: "아래 위치에서 알림을 허용해 주세요.",
      ios: ["내 휴대폰의 설정 앱 > 알림 > 틈답"],
      android: [
        "Chrome에서 열었다면\nChrome 설정 → 사이트 설정 → 알림",
        "앱으로 추가했다면\n설정 → 애플리케이션 → 틈답 → 알림",
      ],
    },
    inAppBrowser: {
      title: "다른 브라우저로 열어 주세요",
      description:
        "카카오톡 안에서는 홈 화면 추가가 안 될 수 있어요.\nSafari나 Chrome에서 열어 주세요.",
    },
    // shortcut: 이미 홈 화면 앱으로 쓰는 중일 때 문구는 디자인에 없어 임시 문구.
    alreadyInstalled: "이미 홈 화면 앱으로 사용 중이에요",
    next: "다음",
    previous: "이전",
    confirm: "확인",
    step: (step: number, total: number) => `${step}/${total}`,
  },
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
