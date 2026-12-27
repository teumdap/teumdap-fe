export const ADMIN_MESSAGES = {
  title: "틈답 어드민",
  operator: "운영진",
  navigation: "관리자 메뉴",
  collapseSidebar: "사이드바 접기",
  expandSidebar: "사이드바 펼치기",
  denied: {
    title: "접근 권한이 없어요",
    description: "운영진만 이용할 수 있는 화면이에요.",
    home: "홈으로",
  },
  comingSoon: {
    title: "준비 중",
    description: "아직 준비 중인 기능이에요.",
  },
  copyAll: "전체 복사",
  copied: "복사했어요",
  copyFailed: "복사하지 못했어요. 브라우저의 클립보드 권한을 확인하고 다시 시도해 주세요.",
  reports: {
    tabs: { ALL: "전체", PENDING_REVIEW: "확인 대기", COMPLETED: "처리 완료" },
    searchPlaceholder: "닉네임·설문 제목 검색",
    listLabel: "신고 목록",
    loading: "신고를 불러오고 있어요",
    empty: { title: "조건에 맞는 신고가 없어요", description: "탭이나 검색어를 바꿔 보세요." },
    selectPrompt: {
      title: "신고를 선택해 주세요",
      description: "목록에서 신고를 누르면 상세가 보여요.",
    },
    reportedAt: (dateTime: string) => `${dateTime} 접수`,
    statusLabels: {
      PENDING_REVIEW: "확인 대기",
      RECLAIMED: "처리 완료 · 회수",
      REJECTED: "처리 완료 · 반려",
      CANCELED: "신고 취소",
    },
    copyColumns: {
      reportNumber: "신고 번호",
      reportedAt: "접수 일시",
      surveyTitle: "설문 제목",
      reporter: "신고한 등록자",
      respondent: "신고 당한 응답자",
      reason: "사유",
      status: "상태",
    },
    sections: { processing: "운영진 처리", report: "신고 정보", survey: "설문 정보" },
    fields: {
      processingResult: "처리 결과",
      processedBy: "처리한 운영진",
      reclaimExplanation: "응답자에게 보여 준 설명",
      reportedAt: "접수 시각",
      reporter: "신고한 등록자",
      respondent: "신고 당한 응답자",
      reason: "신고 사유",
      details: "자세한 신고 사유",
      evidence: "신고 증거 스크린샷",
      surveyTitle: "설문 제목",
      surveyLink: "설문 링크",
      target: "설문 대상",
      duration: "설문 소요 시간",
      reward: "설문 보상",
      responseScreenshot: "완료 인증 스크린샷",
    },
    reclaimedResult: (minutes: number | null) =>
      minutes === null
        ? "회수 · 회수한 시간을 등록자에게 반환 완료"
        : `회수 · 회수한 시간 ${minutes}분을 등록자에게 반환 완료`,
    rejectedResult: "반려 · 도움 시간은 그대로",
    canceledResult: "신고 취소",
    processedBy: (nickname: string, dateTime: string) => `${nickname} · ${dateTime}`,
    processedNotice: "처리된 신고는 다시 처리되지 않으며, 화면에서 되돌릴 수 없습니다.",
    evidenceCaption: "신고한 등록자가 올린 사진 · 운영진만 볼 수 있어요",
    screenshotCaption: "해당 응답자가 올린 인증 화면",
    noImage: "이미지 없음",
    openImage: (order: number) => `이미지 ${order} 원본 보기`,
    minutes: (minutes: number) => `${minutes}분`,
    emptyValue: "-",
    decision: {
      explanationLabel: "응답자에게 보여 줄 설명",
      explanationHint: "(회수할 때만 · 필수 아님)",
      explanationPlaceholder: "예) 안내된 소요 시간과 실제 응답 내용이 달라 회수되었습니다.",
      reclaim: "회수하기",
      reject: "반려하기",
      guide:
        "회수하기 = 신고 승인(응답자 시간을 회수해 등록자에게 반환) · 반려하기 = 신고 반려(도움 시간은 그대로). 어느 쪽이든 누르면 확인 창이 뜨고, 처리한 뒤에는 되돌릴 수 없습니다.",
      reclaimTitle: "회수할까요?",
      reclaimDescription: (respondent: string, minutes: number | null, reporter: string) =>
        minutes === null
          ? `회수하면 응답자(${respondent})의 도움 시간이 회수되어 신고한 등록자(${reporter})에게 반환됩니다.`
          : `회수하면 응답자(${respondent}) 시간 ${minutes}분이 회수되어 신고한 등록자(${reporter})에게 반환됩니다.`,
      rejectTitle: "반려할까요?",
      rejectDescription: "반려하면 도움 시간은 그대로 둡니다.",
      irreversible: "처리한 결과는 화면에서 되돌릴 수 없습니다.",
      cancel: "취소",
      reclaimed: "신고를 회수 처리했어요",
      rejected: "신고를 반려했어요",
      unknownError: "UNKNOWN_ERROR",
    },
  },
  pages: {
    reports: {
      title: "신고 처리",
      description:
        "접수된 신고를 접수 순서대로 보고, 신고마다 [회수하기] 또는 [반려하기]를 고릅니다. 처리한 결과는 되돌릴 수 없습니다.",
    },
    seedSurveys: {
      title: "시드 설문 관리",
      description: "틈답 계정으로 등록한 시드 설문을 관리합니다.",
    },
    helpTime: {
      title: "도움 시간",
      description: "전체 도움 시간 합계와 틈답 계정의 시간 내역을 확인합니다.",
    },
    recruitment: {
      title: "설문 모집 현황",
      description: "설문별 모집 진행 상황과 목표 달성률을 확인합니다.",
    },
    perceivedDuration: {
      title: "체감 소요 시간",
      description: "안내된 소요 시간과 응답자가 체감한 소요 시간을 비교합니다.",
    },
    userProgress: {
      title: "사용자별 진행 현황",
      description: "가입부터 설문 응답과 등록까지 사용자별 진행 단계를 확인합니다.",
    },
  },
} as const;
