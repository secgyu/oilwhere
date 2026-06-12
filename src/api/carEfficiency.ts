import type { FuelCode } from "../config/fuels";

const PROXY_URL = import.meta.env.VITE_OPINET_PROXY_URL as string | undefined;

export class CarEfficiencyError extends Error {}

export interface CarEfficiency {
  /** maker|model|fuelType 조합의 고유 키 */
  id: string;
  maker: string;
  model: string;
  /** 원본 연료 표기 (예: 가솔린, 디젤, 하이브리드, 전기) */
  fuelType: string;
  /** 유가 조회에 쓸 유종 코드. 전기/수소 등은 null */
  fuel: FuelCode | null;
  /** 복합 공인연비 (km/L). 못 찾으면 null */
  combinedKmL: number | null;
}

function proxyBase(): string {
  if (!PROXY_URL) {
    throw new CarEfficiencyError("프록시 주소(VITE_OPINET_PROXY_URL)가 설정되지 않았어요.");
  }
  return PROXY_URL.replace(/\/$/, "");
}

/** 공공데이터포털 표준 응답에서 item 배열을 꺼내요. (구조가 조금씩 달라 방어적으로 처리) */
function extractItems(data: unknown): Record<string, unknown>[] {
  const root = data as Record<string, unknown> | null;
  const body =
    ((root?.response as Record<string, unknown>)?.body as Record<string, unknown>) ??
    (root?.body as Record<string, unknown>) ??
    root ??
    {};

  let items: unknown = body.items ?? body.item ?? [];
  if (items != null && typeof items === "object" && !Array.isArray(items)) {
    const inner = (items as Record<string, unknown>).item;
    items = inner ?? items;
  }
  if (!Array.isArray(items)) items = items != null ? [items] : [];
  return (items as unknown[]).filter((it): it is Record<string, unknown> => it != null && typeof it === "object");
}

function pickByKey(item: Record<string, unknown>, patterns: RegExp[]): string {
  for (const [key, value] of Object.entries(item)) {
    if (value == null) continue;
    const text = String(value).trim();
    if (text === "") continue;
    if (patterns.some((p) => p.test(key))) return text;
  }
  return "";
}

function detectFuel(item: Record<string, unknown>): { fuelType: string; fuel: FuelCode | null } {
  const text = Object.values(item)
    .map((v) => String(v ?? ""))
    .join(" ");
  if (/경유|디젤|diesel/i.test(text)) return { fuelType: "디젤", fuel: "D047" };
  if (/lpg|엘피지/i.test(text)) return { fuelType: "LPG", fuel: "K015" };
  if (/전기|electric|\bev\b/i.test(text)) return { fuelType: "전기", fuel: null };
  if (/수소|hydrogen|fcev/i.test(text)) return { fuelType: "수소", fuel: null };
  if (/하이브리드|hybrid/i.test(text)) return { fuelType: "하이브리드", fuel: "B027" };
  if (/가솔린|휘발유|gasoline|petrol/i.test(text)) return { fuelType: "가솔린", fuel: "B027" };
  return { fuelType: "", fuel: null };
}

function parseNumber(value: unknown): number | null {
  const n = parseFloat(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function pickCombinedKmL(item: Record<string, unknown>): number | null {
  // 0순위: 공공데이터포털 자동차 표시연비 API의 복합(표시)연비 필드
  const display = parseNumber(item.DISPLAY_EFF);
  if (display != null && display > 0 && display < 1000) return display;

  // 1순위: '복합/표시' + 연비/효율 키
  for (const [key, value] of Object.entries(item)) {
    if (/(복합|표시|display)/i.test(key) && /(연비|효율|km|eff)/i.test(key)) {
      const n = parseNumber(value);
      if (n != null && n > 0 && n < 1000) return n;
    }
  }
  // 2순위: 연비/효율/comb/mileage 류 키 중 그럴듯한 값
  for (const [key, value] of Object.entries(item)) {
    if (/(복합|연비|효율|comb|mileage|fe_|fuel.?eco)/i.test(key)) {
      const n = parseNumber(value);
      if (n != null && n > 0 && n < 1000) return n;
    }
  }
  return null;
}

const MAKER_KEYS = [
  /comp/i,
  /제조/,
  /업체/,
  /수입/,
  /maker/i,
  /mnf/i,
  /company/i,
  /brand/i,
  /enterprise/i,
  /manufact/i,
];
const MODEL_KEYS = [/model/i, /모델/, /car.?nm/i, /vhcl/i, /prdt/i];

function normalize(item: Record<string, unknown>): CarEfficiency | null {
  const model = pickByKey(item, MODEL_KEYS);
  if (model === "") return null;
  const maker = pickByKey(item, MAKER_KEYS);
  const { fuelType, fuel } = detectFuel(item);
  const combinedKmL = pickCombinedKmL(item);
  return {
    id: `${maker}|${model}|${fuelType}`,
    maker,
    model,
    fuelType,
    fuel,
    combinedKmL,
  };
}

async function fetchEfficiency(query: { maker?: string; model?: string }): Promise<CarEfficiency[]> {
  const params = new URLSearchParams();
  if (query.maker) params.set("maker", query.maker);
  if (query.model) params.set("model", query.model);

  let res: Response;
  try {
    res = await fetch(`${proxyBase()}/api/car-efficiency?${params.toString()}`);
  } catch {
    throw new CarEfficiencyError("네트워크 연결을 확인해주세요.");
  }
  if (!res.ok) {
    throw new CarEfficiencyError("연비 정보를 불러오지 못했어요.");
  }

  const data: unknown = await res.json();
  const items = extractItems(data);

  const seen = new Set<string>();
  const result: CarEfficiency[] = [];
  for (const item of items) {
    const car = normalize(item);
    if (car == null || seen.has(car.id)) continue;
    seen.add(car.id);
    result.push(car);
  }
  return result;
}

/** 모델명으로 검색해요. */
export function searchByModel(model: string): Promise<CarEfficiency[]> {
  return fetchEfficiency({ model });
}

/** 제조사(브랜드)명으로 검색해요. */
export function searchByMaker(maker: string): Promise<CarEfficiency[]> {
  return fetchEfficiency({ maker });
}
