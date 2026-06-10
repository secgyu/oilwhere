import { katecToLatLng, type LatLng } from "../lib/coords";
import type { FuelCode } from "../config/fuels";
import { getMockStationDetail, getMockStations } from "./mockStations";
import type { Station, StationDetail } from "../types";

const PROXY_URL = import.meta.env.VITE_OPINET_PROXY_URL as string | undefined;

/**
 * 목업 모드 여부.
 * - VITE_USE_MOCK_DATA="true" 이거나
 * - 프록시 주소(VITE_OPINET_PROXY_URL)가 아직 없으면(키 미발급 단계) 자동으로 목업을 사용해요.
 */
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === "true" || !PROXY_URL;

/** 목업에서 네트워크 지연을 흉내 내요. */
function delay<T>(value: T, ms = 350): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export type SortKey = "price" | "distance";

export class OpinetError extends Error {}

function proxyBase(): string {
  if (!PROXY_URL) {
    throw new OpinetError(
      "프록시 주소(VITE_OPINET_PROXY_URL)가 설정되지 않았어요. proxy/README.md를 참고해 배포 후 .env에 넣어주세요.",
    );
  }
  return PROXY_URL.replace(/\/$/, "");
}

function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const n = Number(value.replace(/,/g, ""));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

interface AroundRow {
  UNI_ID?: string;
  OS_NM?: string;
  POLL_DIV_CD?: string;
  PRICE?: number | string;
  DISTANCE?: number | string;
  GIS_X_COORD?: number | string;
  GIS_Y_COORD?: number | string;
  SELF_GUBUN_CD?: string;
}

interface OpinetEnvelope<T> {
  RESULT?: { OIL?: T[] };
}

async function getJson<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${proxyBase()}${path}`);
  } catch {
    throw new OpinetError("네트워크 연결을 확인해주세요.");
  }
  if (!res.ok) {
    throw new OpinetError("주유소 정보를 불러오지 못했어요.");
  }
  return (await res.json()) as T;
}

/** 현재 위치 주변 주유소를 가격순 또는 거리순으로 조회해요. */
export async function fetchNearbyStations(params: {
  location: LatLng;
  fuel: FuelCode;
  sort: SortKey;
  radius?: number;
}): Promise<Station[]> {
  const { location, fuel, sort, radius = 5000 } = params;

  if (USE_MOCK) {
    return delay(getMockStations(location, fuel, sort));
  }

  const query = new URLSearchParams({
    lat: String(location.lat),
    lng: String(location.lng),
    radius: String(radius),
    sort,
    prodcd: fuel,
  });

  const data = await getJson<OpinetEnvelope<AroundRow>>(`/api/around?${query.toString()}`);
  const rows = data.RESULT?.OIL ?? [];

  return rows
    .filter((row) => row.UNI_ID != null)
    .map((row) => {
      const x = toNumber(row.GIS_X_COORD);
      const y = toNumber(row.GIS_Y_COORD);
      return {
        id: String(row.UNI_ID),
        name: row.OS_NM ?? "이름 없음",
        brandCode: row.POLL_DIV_CD ?? "ETC",
        price: toNumber(row.PRICE),
        distance: toNumber(row.DISTANCE),
        position: x && y ? katecToLatLng(x, y) : location,
        isSelf: row.SELF_GUBUN_CD === "Y",
      } satisfies Station;
    })
    .filter((station) => station.price > 0);
}

interface DetailRow {
  UNI_ID?: string;
  OS_NM?: string;
  POLL_DIV_CD?: string;
  VAN_ADR?: string;
  NEW_ADR?: string;
  TEL?: string;
  SELF_YN?: string;
  CAR_WASH_YN?: string;
  MAINT_YN?: string;
  CVS_YN?: string;
  GIS_X_COORD?: number | string;
  GIS_Y_COORD?: number | string;
  OIL_PRICE?: { PRODCD?: string; PRICE?: number | string }[];
}

/** 주유소 상세 정보를 조회해요. */
export async function fetchStationDetail(id: string): Promise<StationDetail> {
  if (USE_MOCK) {
    return delay(getMockStationDetail(id));
  }

  const data = await getJson<OpinetEnvelope<DetailRow>>(`/api/detail?id=${encodeURIComponent(id)}`);
  const row = data.RESULT?.OIL?.[0];
  if (row == null) {
    throw new OpinetError("주유소 정보를 찾을 수 없어요.");
  }

  const prices: Record<string, number> = {};
  for (const item of row.OIL_PRICE ?? []) {
    if (item.PRODCD) prices[item.PRODCD] = toNumber(item.PRICE);
  }

  const x = toNumber(row.GIS_X_COORD);
  const y = toNumber(row.GIS_Y_COORD);

  return {
    id: String(row.UNI_ID ?? id),
    name: row.OS_NM ?? "이름 없음",
    brandCode: row.POLL_DIV_CD ?? "ETC",
    address: row.NEW_ADR || row.VAN_ADR || "주소 정보 없음",
    tel: row.TEL ?? "",
    isSelf: row.SELF_YN === "Y",
    hasCarWash: row.CAR_WASH_YN === "Y",
    hasMaintenance: row.MAINT_YN === "Y",
    hasConvenienceStore: row.CVS_YN === "Y",
    position: x && y ? katecToLatLng(x, y) : null,
    prices,
  };
}
