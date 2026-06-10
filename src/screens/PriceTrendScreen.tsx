import { useMemo, useState } from "react";

import { HOME_FUELS, type FuelCode } from "../config/fuels";
import { formatPrice } from "../lib/format";

/** 전국 평균가 추이 목업 데이터 (최근 8주, 단위: 원/L) */
const TREND_DATA: Record<FuelCode, number[]> = {
  B027: [1632, 1641, 1655, 1668, 1672, 1666, 1659, 1671],
  D047: [1512, 1521, 1534, 1548, 1556, 1551, 1546, 1559],
  K015: [1018, 1024, 1031, 1042, 1048, 1045, 1039, 1051],
  B034: [1842, 1851, 1869, 1885, 1894, 1888, 1879, 1899],
  C004: [1402, 1409, 1418, 1431, 1442, 1438, 1429, 1448],
};

const WEEK_LABELS = ["7주전", "6주전", "5주전", "4주전", "3주전", "2주전", "지난주", "이번주"];

export function PriceTrendScreen() {
  const [fuel, setFuel] = useState<FuelCode>("B027");
  const series = TREND_DATA[fuel];

  const { current, prev, diff } = useMemo(() => {
    const cur = series[series.length - 1];
    const pre = series[series.length - 2];
    return { current: cur, prev: pre, diff: cur - pre };
  }, [series]);

  const rising = diff >= 0;

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#FFFFFF",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header style={{ display: "flex", alignItems: "center", height: 56, padding: "0 20px" }}>
        <span style={{ fontSize: 19, fontWeight: 700, color: "#191F28" }}>유가추이</span>
      </header>

      <div style={{ padding: "4px 20px 0", display: "flex", gap: 8 }}>
        {HOME_FUELS.map((type) => {
          const selected = type.code === fuel;
          return (
            <button
              key={type.code}
              type="button"
              onClick={() => setFuel(type.code)}
              style={{
                flex: 1,
                border: selected ? "none" : "1px solid #E5E8EB",
                borderRadius: 22,
                padding: "10px 0",
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
                color: selected ? "#FFFFFF" : "#4E5968",
                backgroundColor: selected ? "#3182F6" : "#FFFFFF",
              }}
            >
              {type.label}
            </button>
          );
        })}
      </div>

      <div style={{ padding: "24px 20px 8px" }}>
        <div style={{ fontSize: 14, color: "#8B95A1" }}>이번 주 전국 평균가</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
          <span style={{ fontSize: 34, fontWeight: 800, color: "#191F28" }}>{formatPrice(current)}</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: rising ? "#F04452" : "#3182F6" }}>
            {rising ? "▲" : "▼"} {formatPrice(Math.abs(diff))} (지난주 {formatPrice(prev)})
          </span>
        </div>
      </div>

      <TrendChart series={series} />

      <div style={{ padding: "0 20px", fontSize: 12, color: "#B0B8C1" }}>
        * 목업 데이터예요. 오피넷 API 연동 시 실제 평균가로 대체돼요.
      </div>
    </div>
  );
}

function TrendChart({ series }: { series: number[] }) {
  const width = 320;
  const height = 180;
  const padX = 8;
  const padY = 20;

  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = Math.max(max - min, 1);

  const points = series.map((value, index) => {
    const x = padX + (index * (width - padX * 2)) / (series.length - 1);
    const y = padY + (1 - (value - min) / span) * (height - padY * 2);
    return { x, y, value };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

  return (
    <div style={{ padding: "12px 20px 16px" }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="유가 추이 그래프">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3182F6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3182F6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#trendFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#3182F6"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === points.length - 1 ? 4.5 : 3}
            fill="#FFFFFF"
            stroke="#3182F6"
            strokeWidth={2}
          />
        ))}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        {WEEK_LABELS.map((label) => (
          <span key={label} style={{ fontSize: 10, color: "#B0B8C1" }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
