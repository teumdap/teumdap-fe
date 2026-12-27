export const SETTINGS_MESSAGES = {
  title: "설정",
  logout: "로그아웃",
  logoutConfirmTitle: "로그아웃 하시겠습니까?",
  logoutConfirmDescription: "로그인 화면으로 이동해요.",
  cancelLogout: "취소",
  loggingOut: "로그아웃 중이에요",
  withdraw: "탈퇴하기",
  withdrawConfirmTitle: "정말 탈퇴하시겠습니까?",
  withdrawNotices: [
    "닉네임과 프로필이 지워져요.",
    "시간 기록은 남지만 '탈퇴한 사용자'로 바뀌어요.",
    // shortcut: 기획 확정 전 임시 문구, 확정되면 교체.
    "남은 도움 시간은 사라지고, 모집 중인 내 설문은 마감돼요.",
  ],
  cancelWithdraw: "취소",
} as const;
