import type { LatLng } from "../lib/coords";

export interface Region {
  id: string;
  /** 헤더에 표시할 짧은 이름 (예: "서울 강남구") */
  label: string;
  /** 선택 시트에서 묶을 그룹 */
  group: string;
  center: LatLng;
}

/**
 * 지역 선택용 데이터셋. 선택한 지역의 중심좌표를 기준으로 반경 검색을 해요.
 * 현재는 서울 25개 자치구 + 시/도 대표 좌표를 제공하고, 필요 시 시/군/구를 더 추가할 수 있어요.
 */
export const REGIONS: Region[] = [
  // 서울특별시 (자치구)
  { id: "seoul-gangnam", label: "서울 강남구", group: "서울특별시", center: { lat: 37.5172, lng: 127.0473 } },
  { id: "seoul-gangdong", label: "서울 강동구", group: "서울특별시", center: { lat: 37.5301, lng: 127.1238 } },
  { id: "seoul-gangbuk", label: "서울 강북구", group: "서울특별시", center: { lat: 37.6396, lng: 127.0257 } },
  { id: "seoul-gangseo", label: "서울 강서구", group: "서울특별시", center: { lat: 37.5509, lng: 126.8495 } },
  { id: "seoul-gwanak", label: "서울 관악구", group: "서울특별시", center: { lat: 37.4784, lng: 126.9516 } },
  { id: "seoul-gwangjin", label: "서울 광진구", group: "서울특별시", center: { lat: 37.5385, lng: 127.0823 } },
  { id: "seoul-guro", label: "서울 구로구", group: "서울특별시", center: { lat: 37.4954, lng: 126.8874 } },
  { id: "seoul-geumcheon", label: "서울 금천구", group: "서울특별시", center: { lat: 37.4569, lng: 126.8955 } },
  { id: "seoul-nowon", label: "서울 노원구", group: "서울특별시", center: { lat: 37.6542, lng: 127.0568 } },
  { id: "seoul-dobong", label: "서울 도봉구", group: "서울특별시", center: { lat: 37.6688, lng: 127.0471 } },
  { id: "seoul-dongdaemun", label: "서울 동대문구", group: "서울특별시", center: { lat: 37.5744, lng: 127.0396 } },
  { id: "seoul-dongjak", label: "서울 동작구", group: "서울특별시", center: { lat: 37.5124, lng: 126.9393 } },
  { id: "seoul-mapo", label: "서울 마포구", group: "서울특별시", center: { lat: 37.5663, lng: 126.9019 } },
  { id: "seoul-seodaemun", label: "서울 서대문구", group: "서울특별시", center: { lat: 37.5791, lng: 126.9368 } },
  { id: "seoul-seocho", label: "서울 서초구", group: "서울특별시", center: { lat: 37.4837, lng: 127.0324 } },
  { id: "seoul-seongdong", label: "서울 성동구", group: "서울특별시", center: { lat: 37.5634, lng: 127.0369 } },
  { id: "seoul-seongbuk", label: "서울 성북구", group: "서울특별시", center: { lat: 37.5894, lng: 127.0167 } },
  { id: "seoul-songpa", label: "서울 송파구", group: "서울특별시", center: { lat: 37.5145, lng: 127.1059 } },
  { id: "seoul-yangcheon", label: "서울 양천구", group: "서울특별시", center: { lat: 37.517, lng: 126.8665 } },
  { id: "seoul-yeongdeungpo", label: "서울 영등포구", group: "서울특별시", center: { lat: 37.5264, lng: 126.8962 } },
  { id: "seoul-yongsan", label: "서울 용산구", group: "서울특별시", center: { lat: 37.5384, lng: 126.9654 } },
  { id: "seoul-eunpyeong", label: "서울 은평구", group: "서울특별시", center: { lat: 37.6027, lng: 126.9291 } },
  { id: "seoul-jongno", label: "서울 종로구", group: "서울특별시", center: { lat: 37.5731, lng: 126.9793 } },
  { id: "seoul-jung", label: "서울 중구", group: "서울특별시", center: { lat: 37.5636, lng: 126.9976 } },
  { id: "seoul-jungnang", label: "서울 중랑구", group: "서울특별시", center: { lat: 37.6063, lng: 127.0925 } },

  // 광역시 · 도 (대표 좌표)
  { id: "busan", label: "부산광역시", group: "광역시·도", center: { lat: 35.1796, lng: 129.0756 } },
  { id: "daegu", label: "대구광역시", group: "광역시·도", center: { lat: 35.8714, lng: 128.6014 } },
  { id: "incheon", label: "인천광역시", group: "광역시·도", center: { lat: 37.4563, lng: 126.7052 } },
  { id: "gwangju", label: "광주광역시", group: "광역시·도", center: { lat: 35.1595, lng: 126.8526 } },
  { id: "daejeon", label: "대전광역시", group: "광역시·도", center: { lat: 36.3504, lng: 127.3845 } },
  { id: "ulsan", label: "울산광역시", group: "광역시·도", center: { lat: 35.5384, lng: 129.3114 } },
  { id: "sejong", label: "세종특별자치시", group: "광역시·도", center: { lat: 36.4801, lng: 127.289 } },
  { id: "gyeonggi", label: "경기도 (수원)", group: "광역시·도", center: { lat: 37.2636, lng: 127.0286 } },
  { id: "gangwon", label: "강원특별자치도 (춘천)", group: "광역시·도", center: { lat: 37.8813, lng: 127.7298 } },
  { id: "chungbuk", label: "충청북도 (청주)", group: "광역시·도", center: { lat: 36.6424, lng: 127.489 } },
  { id: "chungnam", label: "충청남도 (천안)", group: "광역시·도", center: { lat: 36.8151, lng: 127.1139 } },
  { id: "jeonbuk", label: "전북특별자치도 (전주)", group: "광역시·도", center: { lat: 35.8242, lng: 127.148 } },
  { id: "jeonnam", label: "전라남도 (목포)", group: "광역시·도", center: { lat: 34.8118, lng: 126.3922 } },
  { id: "gyeongbuk", label: "경상북도 (안동)", group: "광역시·도", center: { lat: 36.5684, lng: 128.7294 } },
  { id: "gyeongnam", label: "경상남도 (창원)", group: "광역시·도", center: { lat: 35.228, lng: 128.6811 } },
  { id: "jeju", label: "제주특별자치도 (제주)", group: "광역시·도", center: { lat: 33.4996, lng: 126.5312 } },
];

export const REGION_GROUPS = ["서울특별시", "광역시·도"] as const;
