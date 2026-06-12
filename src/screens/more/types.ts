export type MorePageKey =
  | "notifications"
  | "notice"
  | "event"
  | "faq"
  | "support"
  | "settings"
  | "terms"
  | "privacy"
  | "location-terms";

/** 약관/방침 페이지 키 (동일 레이아웃을 공유해요) */
export type ArticleKey = "terms" | "privacy" | "location-terms";

export const MORE_TITLES: Record<MorePageKey, string> = {
  notifications: "알림",
  notice: "공지사항",
  event: "이벤트",
  faq: "자주 묻는 질문",
  support: "고객센터",
  settings: "앱 설정",
  terms: "이용약관",
  privacy: "개인정보 처리방침",
  "location-terms": "위치기반 서비스 이용약관",
};
