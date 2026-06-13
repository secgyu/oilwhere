export const DOWN_COLOR = "var(--positive)";
export const UP_COLOR = "var(--danger)";

interface PriceDeltaProps {
  diff: number;
  formatValue?: (abs: number) => string;
  suffix?: string;
  fontSize?: number;
}

export function PriceDelta({
  diff,
  formatValue = (abs) => abs.toLocaleString("ko-KR"),
  suffix = "원",
  fontSize = 15,
}: PriceDeltaProps) {
  const down = diff <= 0;
  return (
    <span css={{ fontSize, fontWeight: 700, color: down ? DOWN_COLOR : UP_COLOR }}>
      {down ? "▼" : "▲"} {formatValue(Math.abs(diff))}
      {suffix}
    </span>
  );
}
