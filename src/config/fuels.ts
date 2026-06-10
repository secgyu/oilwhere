export type FuelCode = "B027" | "D047" | "B034" | "C004" | "K015";

export interface FuelType {
  code: FuelCode;
  label: string;
}

export const FUEL_TYPES: FuelType[] = [
  { code: "B027", label: "휘발유" },
  { code: "D047", label: "경유" },
  { code: "B034", label: "고급휘발유" },
  { code: "K015", label: "LPG" },
  { code: "C004", label: "실내등유" },
];

export const DEFAULT_FUEL: FuelCode = "B027";

/** 홈 화면 상단 칩에 노출할 대표 유종 (차량용 4종) */
export const HOME_FUELS: FuelType[] = [
  { code: "B027", label: "휘발유" },
  { code: "B034", label: "고급휘발유" },
  { code: "D047", label: "경유" },
  { code: "K015", label: "LPG" },
];

export function fuelLabel(code: string): string {
  return FUEL_TYPES.find((f) => f.code === code)?.label ?? code;
}

/** 오피넷 브랜드 코드(POLL_DIV_CD) -> 표시 이름 */
const BRAND_NAMES: Record<string, string> = {
  SKE: "SK에너지",
  GSC: "GS칼텍스",
  HDO: "현대오일뱅크",
  SOL: "S-OIL",
  RTO: "자영알뜰",
  RTX: "고속도로알뜰",
  NHO: "농협알뜰",
  ETC: "자가상표",
  E1: "E1",
  SKG: "SK가스",
};

export function brandName(code: string): string {
  return BRAND_NAMES[code] ?? "기타";
}

/** 브랜드별 대표 색상 (마커/뱃지에 사용) */
const BRAND_COLORS: Record<string, string> = {
  SKE: "#E2231A",
  GSC: "#00A0E2",
  HDO: "#003C7D",
  SOL: "#FFB81C",
  RTO: "#1AAB5C",
  RTX: "#1AAB5C",
  NHO: "#1AAB5C",
  E1: "#E2231A",
  SKG: "#E2231A",
};

export function brandColor(code: string): string {
  return BRAND_COLORS[code] ?? "#8B95A1";
}
