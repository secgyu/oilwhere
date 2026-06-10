import { distanceInMeters, type LatLng } from "../lib/coords";
import type { FuelCode } from "../config/fuels";
import type { SortKey } from "./opinet";
import type { Station, StationDetail } from "../types";

/**
 * 오피넷 API 키 발급 전 사용하는 목업 데이터예요.
 * 실제 API가 연동되면 src/api/opinet.ts 의 USE_MOCK 분기로 자동 대체돼요.
 */

interface MockSeed {
  id: string;
  name: string;
  brandCode: string;
  isSelf: boolean;
  /** 검색 위치 기준 위경도 오프셋 (대략 수백 m ~ 2km) */
  offset: LatLng;
  /** 휘발유(B027) 기준 가격. 다른 유종은 비율로 환산해요. */
  basePrice: number;
}

const MOCK_SEEDS: MockSeed[] = [
  {
    id: "mock-1",
    name: "알뜰셀프주유소",
    brandCode: "RTO",
    isSelf: true,
    offset: { lat: 0.0021, lng: 0.0016 },
    basePrice: 1618,
  },
  {
    id: "mock-2",
    name: "GS칼텍스 한빛주유소",
    brandCode: "GSC",
    isSelf: false,
    offset: { lat: -0.0014, lng: 0.0028 },
    basePrice: 1689,
  },
  {
    id: "mock-3",
    name: "SK에너지 중앙주유소",
    brandCode: "SKE",
    isSelf: true,
    offset: { lat: 0.0032, lng: -0.0019 },
    basePrice: 1675,
  },
  {
    id: "mock-4",
    name: "현대오일뱅크 새빛주유소",
    brandCode: "HDO",
    isSelf: false,
    offset: { lat: -0.0027, lng: -0.0012 },
    basePrice: 1702,
  },
  {
    id: "mock-5",
    name: "S-OIL 그린주유소",
    brandCode: "SOL",
    isSelf: true,
    offset: { lat: 0.0009, lng: -0.0034 },
    basePrice: 1649,
  },
  {
    id: "mock-6",
    name: "농협알뜰주유소",
    brandCode: "NHO",
    isSelf: true,
    offset: { lat: -0.0038, lng: 0.0007 },
    basePrice: 1631,
  },
  {
    id: "mock-7",
    name: "행복주유소",
    brandCode: "ETC",
    isSelf: false,
    offset: { lat: 0.0045, lng: 0.0033 },
    basePrice: 1724,
  },
];

/** 유종별 가격 보정 비율 (휘발유 기준) */
const FUEL_RATIO: Record<FuelCode, number> = {
  B027: 1, // 휘발유
  D047: 0.93, // 경유
  B034: 1.12, // 고급휘발유
  C004: 0.86, // 실내등유
  K015: 0.64, // LPG
};

function priceFor(seed: MockSeed, fuel: FuelCode): number {
  const ratio = FUEL_RATIO[fuel] ?? 1;
  return Math.round((seed.basePrice * ratio) / 10) * 10 + 1;
}

/** 목업 주변 주유소 목록을 반환해요. 좌표는 검색 위치 기준으로 배치돼요. */
export function getMockStations(location: LatLng, fuel: FuelCode, sort: SortKey): Station[] {
  const stations: Station[] = MOCK_SEEDS.map((seed) => {
    const position: LatLng = {
      lat: location.lat + seed.offset.lat,
      lng: location.lng + seed.offset.lng,
    };
    return {
      id: seed.id,
      name: seed.name,
      brandCode: seed.brandCode,
      price: priceFor(seed, fuel),
      distance: Math.round(distanceInMeters(location, position)),
      position,
      isSelf: seed.isSelf,
    } satisfies Station;
  });

  return stations.sort((a, b) => (sort === "price" ? a.price - b.price : a.distance - b.distance));
}

/** 상세 화면 지도 표시용 기준 좌표 (목업: 서울 강남) */
const MOCK_DETAIL_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

/** 목업 주유소 상세 정보를 반환해요. */
export function getMockStationDetail(id: string): StationDetail {
  const seed = MOCK_SEEDS.find((s) => s.id === id) ?? MOCK_SEEDS[0];

  const prices: Record<string, number> = {};
  (Object.keys(FUEL_RATIO) as FuelCode[]).forEach((fuel) => {
    prices[fuel] = priceFor(seed, fuel);
  });

  return {
    id: seed.id,
    name: seed.name,
    brandCode: seed.brandCode,
    address: "서울특별시 강남구 테헤란로 (목업 주소)",
    tel: "02-1234-5678",
    isSelf: seed.isSelf,
    hasCarWash: seed.id !== "mock-7",
    hasMaintenance: seed.brandCode === "SKE" || seed.brandCode === "GSC",
    hasConvenienceStore: seed.id !== "mock-6",
    position: {
      lat: MOCK_DETAIL_CENTER.lat + seed.offset.lat,
      lng: MOCK_DETAIL_CENTER.lng + seed.offset.lng,
    },
    prices,
  };
}
