import { katecToLatLng, type LatLng } from "../lib/coords";
import type { FuelCode } from "../config/fuels";
import type { Station, StationDetail } from "../types";

const PROXY_URL = import.meta.env.VITE_OPINET_PROXY_URL as string | undefined;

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
  // 오피넷 aroundAll.do 응답은 끝에 D가 없는 GIS_X_COOR 형태를 써요.
  GIS_X_COOR?: number | string;
  GIS_Y_COOR?: number | string;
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
  sort?: SortKey;
  radius?: number;
}): Promise<Station[]> {
  const { location, fuel, sort = "price", radius = 5000 } = params;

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
      const x = toNumber(row.GIS_X_COOR ?? row.GIS_X_COORD);
      const y = toNumber(row.GIS_Y_COOR ?? row.GIS_Y_COORD);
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

export interface PriceTrendPoint {
  /** YYYYMMDD */
  date: string;
  price: number;
}

export interface RegionPrice {
  name: string;
  price: number;
  /** 전일 대비 변동 (음수면 하락) */
  diff: number;
}

export interface PriceTrend {
  /** 최근 7일 일별 전국 평균가 (오름차순) */
  series: PriceTrendPoint[];
  /** 전국 평균가 (가장 최근일) */
  avgPrice: number;
  /** 7일 전 대비 변동 (음수면 하락) */
  weeklyDiff: number;
  /** 시도별 평균가 (전국 제외) */
  regions: RegionPrice[];
}

interface RecentRow {
  DATE?: string;
  PRODCD?: string;
  PRICE?: number | string;
}

interface SidoRow {
  SIDOCD?: string;
  SIDONM?: string;
  PRICE?: number | string;
  DIFF?: number | string;
}

/** 유가추이(최근 7일 전국 평균 + 시도별 평균)를 조회해요. */
export async function fetchPriceTrend(prodcd: FuelCode): Promise<PriceTrend> {
  const [recent, sido] = await Promise.all([
    getJson<OpinetEnvelope<RecentRow>>(`/api/price-recent?prodcd=${prodcd}`),
    getJson<OpinetEnvelope<SidoRow>>(`/api/price-sido?prodcd=${prodcd}`),
  ]);

  // 전국 평균가는 일별 변동이 1원 미만(소수점)이라, 정수로 반올림하면 그래프가 평평해져요.
  // 오피넷 표기처럼 소수 둘째 자리까지 살려요.
  const round2 = (value: number) => Math.round(value * 100) / 100;

  const series = (recent.RESULT?.OIL ?? [])
    .filter((row) => row.DATE != null)
    .map((row) => ({ date: String(row.DATE), price: round2(toNumber(row.PRICE)) }))
    .filter((point) => point.price > 0);

  const avgPrice = series.length > 0 ? series[series.length - 1].price : 0;
  const weeklyDiff = series.length >= 2 ? round2(series[series.length - 1].price - series[0].price) : 0;

  const regions = (sido.RESULT?.OIL ?? [])
    .filter((row) => row.SIDOCD != null && row.SIDOCD !== "00")
    .map((row) => ({
      name: row.SIDONM ?? "",
      price: round2(toNumber(row.PRICE)),
      diff: round2(toNumber(row.DIFF)),
    }))
    .filter((region) => region.price > 0);

  return { series, avgPrice, weeklyDiff, regions };
}

interface DetailRow {
  UNI_ID?: string;
  OS_NM?: string;
  // detailById.do는 POLL_DIV_CO(끝 글자 O), 좌표는 GIS_X_COOR 형태를 써요.
  POLL_DIV_CO?: string;
  POLL_DIV_CD?: string;
  VAN_ADR?: string;
  NEW_ADR?: string;
  TEL?: string;
  SELF_YN?: string;
  CAR_WASH_YN?: string;
  MAINT_YN?: string;
  CVS_YN?: string;
  GIS_X_COOR?: number | string;
  GIS_Y_COOR?: number | string;
  GIS_X_COORD?: number | string;
  GIS_Y_COORD?: number | string;
  OIL_PRICE?: { PRODCD?: string; PRICE?: number | string }[];
}

/** 주유소 상세 정보를 조회해요. */
export async function fetchStationDetail(id: string): Promise<StationDetail> {
  const data = await getJson<OpinetEnvelope<DetailRow>>(`/api/detail?id=${encodeURIComponent(id)}`);
  const row = data.RESULT?.OIL?.[0];
  if (row == null) {
    throw new OpinetError("주유소 정보를 찾을 수 없어요.");
  }

  const prices: Record<string, number> = {};
  for (const item of row.OIL_PRICE ?? []) {
    if (item.PRODCD) prices[item.PRODCD] = toNumber(item.PRICE);
  }

  const x = toNumber(row.GIS_X_COOR ?? row.GIS_X_COORD);
  const y = toNumber(row.GIS_Y_COOR ?? row.GIS_Y_COORD);

  return {
    id: String(row.UNI_ID ?? id),
    name: row.OS_NM ?? "이름 없음",
    brandCode: row.POLL_DIV_CO ?? row.POLL_DIV_CD ?? "ETC",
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
