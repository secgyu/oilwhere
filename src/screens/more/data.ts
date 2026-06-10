import type { ArticleKey } from "./types";

export interface Notice {
  id: string;
  title: string;
  date: string;
  body: string;
}

export const NOTICES: Notice[] = [
  {
    id: "n1",
    title: "기름어디 v1.0.0 정식 출시 안내",
    date: "2026.06.01",
    body: "전국 주유소 실시간 최저가와 유가 추이를 한눈에 볼 수 있는 기름어디가 정식 출시되었어요. 앞으로 더 정확한 가격 정보와 다양한 기능으로 찾아뵙겠습니다.",
  },
  {
    id: "n2",
    title: "유가 정보 업데이트 주기 안내",
    date: "2026.05.20",
    body: "주유소 가격 정보는 오피넷 공공데이터를 기반으로 하루 1회 이상 갱신돼요. 주유소 사정에 따라 실제 판매가와 다를 수 있는 점 참고해 주세요.",
  },
  {
    id: "n3",
    title: "전기차 충전소 정보 베타 오픈",
    date: "2026.05.02",
    body: "즐겨찾기에서 전기차 충전소를 등록하고 급속·완속 충전 요금을 확인할 수 있는 기능을 베타로 제공해요.",
  },
];

export interface EventItem {
  id: string;
  title: string;
  period: string;
  desc: string;
  color: string;
}

export const EVENTS: EventItem[] = [
  {
    id: "e1",
    title: "첫 즐겨찾기 등록하고 포인트 받기",
    period: "2026.06.01 ~ 06.30",
    desc: "주유소를 즐겨찾기에 처음 등록하면 토스포인트 500P를 드려요.",
    color: "linear-gradient(135deg, #4593FC, #2272EB)",
  },
  {
    id: "e2",
    title: "최저가 주유소 인증 챌린지",
    period: "2026.06.10 ~ 07.10",
    desc: "내 주변 최저가 주유소에서 주유 인증하면 추첨을 통해 주유 상품권을 드려요.",
    color: "linear-gradient(135deg, #21C997, #0DAA5A)",
  },
  {
    id: "e3",
    title: "친구 초대 이벤트",
    period: "상시 진행",
    desc: "친구를 초대하면 초대한 분과 초대받은 분 모두에게 혜택을 드려요.",
    color: "linear-gradient(135deg, #FFB020, #FF8A00)",
  },
];

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: "가격 정보는 얼마나 자주 업데이트되나요?",
    a: "오피넷 공공데이터를 기반으로 하루 1회 이상 갱신돼요. 주유소 사정에 따라 실제 판매가와 차이가 있을 수 있어요.",
  },
  {
    q: "내 위치 주변 주유소가 안 보여요.",
    a: "위치 권한이 허용되어 있는지 확인해 주세요. 권한을 거부한 경우 상단 위치 버튼에서 지역을 직접 선택할 수 있어요.",
  },
  {
    q: "최저가는 어떤 기준인가요?",
    a: "선택한 유종(휘발유·경유·LPG 등)을 기준으로, 검색 반경 내 주유소 중 판매가가 가장 낮은 곳을 최저가로 표시해요.",
  },
  {
    q: "즐겨찾기는 몇 개까지 등록할 수 있나요?",
    a: "개수 제한 없이 자주 가는 주유소와 충전소를 자유롭게 등록할 수 있어요.",
  },
];

export interface Article {
  intro?: string;
  sections: { heading: string; paragraphs: string[] }[];
  effectiveDate: string;
}

export const ARTICLES: Record<ArticleKey, Article> = {
  terms: {
    intro:
      "본 약관은 기름어디(이하 '회사')가 제공하는 서비스의 이용과 관련하여 회사와 이용자 간의 권리·의무 및 책임사항을 규정합니다.",
    sections: [
      {
        heading: "제1조 (목적)",
        paragraphs: [
          "이 약관은 회사가 제공하는 주유소 가격 정보 및 관련 서비스의 이용 조건과 절차, 회사와 이용자의 권리·의무 및 책임사항을 정함을 목적으로 합니다.",
        ],
      },
      {
        heading: "제2조 (서비스의 제공)",
        paragraphs: [
          "회사는 오피넷 등 공공데이터를 기반으로 주유소 가격, 위치, 유가 추이 정보를 제공합니다.",
          "제공되는 가격 정보는 참고용이며, 실제 판매가와 다를 수 있습니다.",
        ],
      },
      {
        heading: "제3조 (이용자의 의무)",
        paragraphs: [
          "이용자는 서비스를 본래의 목적에 맞게 이용해야 하며, 회사의 사전 동의 없이 정보를 무단으로 복제·배포할 수 없습니다.",
        ],
      },
    ],
    effectiveDate: "2026년 6월 1일",
  },
  privacy: {
    intro: "회사는 이용자의 개인정보를 중요하게 생각하며, 개인정보 보호법 등 관련 법령을 준수합니다.",
    sections: [
      {
        heading: "1. 수집하는 개인정보 항목",
        paragraphs: ["위치 정보(주변 주유소 검색 목적), 기기 정보, 서비스 이용 기록을 수집할 수 있습니다."],
      },
      {
        heading: "2. 개인정보의 이용 목적",
        paragraphs: ["수집한 정보는 주변 주유소 추천, 서비스 개선, 고객 문의 응대를 위해 이용됩니다."],
      },
      {
        heading: "3. 개인정보의 보유 및 파기",
        paragraphs: [
          "수집한 개인정보는 이용 목적이 달성되면 지체 없이 파기하며, 관련 법령에 따라 일정 기간 보관할 수 있습니다.",
        ],
      },
    ],
    effectiveDate: "2026년 6월 1일",
  },
  "location-terms": {
    intro: "본 약관은 회사가 제공하는 위치기반 서비스와 관련하여 회사와 개인위치정보주체 간의 권리·의무를 규정합니다.",
    sections: [
      {
        heading: "제1조 (위치정보의 이용)",
        paragraphs: [
          "회사는 이용자의 현재 위치를 기반으로 주변 주유소·충전소를 검색하고 추천하는 데 위치정보를 이용합니다.",
        ],
      },
      {
        heading: "제2조 (위치정보의 보유 기간)",
        paragraphs: ["실시간 위치정보는 서비스 제공 직후 즉시 파기하며, 별도로 저장하지 않습니다."],
      },
      {
        heading: "제3조 (권리 행사)",
        paragraphs: ["이용자는 언제든지 기기 설정 또는 앱 설정에서 위치 정보 제공 동의를 철회할 수 있습니다."],
      },
    ],
    effectiveDate: "2026년 6월 1일",
  },
};
