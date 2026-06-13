export type TrendFuel = "B027" | "B034" | "D047" | "K015";

export const FUEL_TABS: { code: TrendFuel; label: string }[] = [
  { code: "B027", label: "휘발유" },
  { code: "B034", label: "고급휘발유" },
  { code: "D047", label: "경유" },
  { code: "K015", label: "LPG" },
];

export const PERIODS: { days: number; label: string }[] = [
  { days: 7, label: "최근 7일" },
  { days: 5, label: "최근 5일" },
  { days: 3, label: "최근 3일" },
];

export const ALL_REGION = "전국";

/** "20260603" → "06.03" */
export function formatDateLabel(yyyymmdd: string): string {
  if (yyyymmdd.length !== 8) return yyyymmdd;
  return `${yyyymmdd.slice(4, 6)}.${yyyymmdd.slice(6, 8)}`;
}
