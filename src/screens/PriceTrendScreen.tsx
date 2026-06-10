import { useState } from "react";

import { ChevronDownIcon } from "../components/icons";
import { formatPrice } from "../lib/format";

type TrendFuel = "B027" | "D047" | "K015";

interface RegionPrice {
  name: string;
  price: number;
  /** 지난주 대비 변동 (음수면 하락) */
  diff: number;
}

interface FuelTrend {
  /** 전국 평균 가격 */
  avgPrice: number;
  /** 지난주 대비 변동 (음수면 하락) */
  weeklyDiff: number;
  /** 최근 6개월 주간 평균가 추이 */
  series: number[];
  regions: RegionPrice[];
}

const FUEL_TABS: { code: TrendFuel; label: string }[] = [
  { code: "B027", label: "휘발유" },
  { code: "D047", label: "경유" },
  { code: "K015", label: "LPG" },
];

const X_LABELS = ["03.01", "04.01", "05.01", "06.01", "07.01", "08.01"];

/** 전국 평균가 추이 목업 데이터 (오피넷 API 연동 전) */
const TREND_DATA: Record<TrendFuel, FuelTrend> = {
  B027: {
    avgPrice: 1589,
    weeklyDiff: -23,
    series: [
      1602, 1615, 1631, 1648, 1666, 1683, 1697, 1706, 1700, 1689, 1677, 1664, 1651, 1640, 1632, 1647, 1659, 1651, 1640,
      1628, 1617, 1607, 1612, 1589,
    ],
    regions: [
      { name: "서울", price: 1612, diff: -18 },
      { name: "경기", price: 1598, diff: -20 },
      { name: "인천", price: 1583, diff: -22 },
      { name: "부산", price: 1567, diff: -24 },
      { name: "대구", price: 1553, diff: -26 },
    ],
  },
  D047: {
    avgPrice: 1492,
    weeklyDiff: -19,
    series: [
      1508, 1520, 1535, 1551, 1569, 1585, 1598, 1605, 1599, 1588, 1576, 1563, 1551, 1540, 1532, 1547, 1559, 1551, 1540,
      1528, 1517, 1507, 1511, 1492,
    ],
    regions: [
      { name: "서울", price: 1515, diff: -15 },
      { name: "경기", price: 1499, diff: -18 },
      { name: "인천", price: 1488, diff: -20 },
      { name: "부산", price: 1472, diff: -21 },
      { name: "대구", price: 1461, diff: -23 },
    ],
  },
  K015: {
    avgPrice: 1042,
    weeklyDiff: -8,
    series: [
      1052, 1060, 1071, 1083, 1096, 1108, 1118, 1124, 1119, 1110, 1100, 1089, 1078, 1068, 1061, 1073, 1083, 1075, 1065,
      1055, 1047, 1040, 1050, 1042,
    ],
    regions: [
      { name: "서울", price: 1058, diff: -6 },
      { name: "경기", price: 1049, diff: -7 },
      { name: "인천", price: 1038, diff: -9 },
      { name: "부산", price: 1025, diff: -10 },
      { name: "대구", price: 1018, diff: -11 },
    ],
  },
};

const DOWN_COLOR = "#0DAA5A";
const UP_COLOR = "#F04452";

export function PriceTrendScreen() {
  const [fuel, setFuel] = useState<TrendFuel>("B027");
  const data = TREND_DATA[fuel];

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#FFFFFF",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
          padding: "0 20px",
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: "#191F28" }}>유가추이</span>
        <button
          type="button"
          aria-label="도움말"
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            border: "none",
            backgroundColor: "#F2F4F6",
            color: "#8B95A1",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          ?
        </button>
      </header>

      <FuelTabs value={fuel} onChange={setFuel} />

      <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 20px 8px" }}>
        <DropdownButton label="전국" />
        <DropdownButton label="최근 6개월" />
      </div>

      <div style={{ padding: "8px 20px 0" }}>
        <PriceCard data={data} />
      </div>

      <RegionSection regions={data.regions} />

      <div style={{ padding: "16px 20px", fontSize: 12, color: "#B0B8C1" }}>
        * 목업 데이터예요. 오피넷 API 연동 시 실제 평균가로 대체돼요.
      </div>
    </div>
  );
}

function FuelTabs({ value, onChange }: { value: TrendFuel; onChange: (fuel: TrendFuel) => void }) {
  return (
    <div style={{ display: "flex", borderBottom: "1px solid #F2F4F6" }}>
      {FUEL_TABS.map((tab) => {
        const selected = tab.code === value;
        return (
          <button
            key={tab.code}
            type="button"
            onClick={() => onChange(tab.code)}
            style={{
              flex: 1,
              position: "relative",
              border: "none",
              background: "transparent",
              padding: "14px 0",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              color: selected ? "#3182F6" : "#8B95A1",
            }}
          >
            {tab.label}
            {selected && (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: -1,
                  height: 2,
                  backgroundColor: "#3182F6",
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

function DropdownButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        border: "1px solid #E5E8EB",
        borderRadius: 8,
        backgroundColor: "#FFFFFF",
        padding: "7px 10px",
        fontSize: 13,
        fontWeight: 600,
        color: "#4E5968",
        cursor: "pointer",
      }}
    >
      {label}
      <ChevronDownIcon size={14} color="#8B95A1" />
    </button>
  );
}

function PriceCard({ data }: { data: FuelTrend }) {
  const down = data.weeklyDiff <= 0;
  const diffColor = down ? DOWN_COLOR : UP_COLOR;

  return (
    <div style={{ border: "1px solid #EDF0F2", borderRadius: 16, padding: "18px 16px" }}>
      <div style={{ fontSize: 13, color: "#8B95A1" }}>전국 평균 가격</div>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: "#3182F6" }}>{formatPrice(data.avgPrice)}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#8B95A1" }}>L당</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: diffColor }}>
            {down ? "▼" : "▲"} {Math.abs(data.weeklyDiff).toLocaleString("ko-KR")}원
          </div>
          <div style={{ fontSize: 12, color: "#8B95A1", marginTop: 2 }}>지난주 대비</div>
        </div>
      </div>

      <TrendChart series={data.series} />
    </div>
  );
}

function TrendChart({ series }: { series: number[] }) {
  const width = 340;
  const height = 200;
  const padL = 40;
  const padR = 18;
  const padT = 16;
  const padB = 24;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const dataMin = Math.min(...series);
  const dataMax = Math.max(...series);
  const margin = Math.max((dataMax - dataMin) * 0.2, 20);
  const lo = Math.floor((dataMin - margin) / 50) * 50;
  const hi = Math.ceil((dataMax + margin) / 50) * 50;
  const span = Math.max(hi - lo, 1);

  const xAt = (index: number) => padL + (index * plotW) / (series.length - 1);
  const yAt = (value: number) => padT + (1 - (value - lo) / span) * plotH;

  const points = series.map((value, index) => ({ x: xAt(index), y: yAt(value), value }));
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  const ticks = [hi, hi - span / 3, lo + span / 3, lo];
  const last = points[points.length - 1];

  const bubbleW = 48;
  const bubbleH = 22;
  const bubbleX = Math.min(last.x - bubbleW / 2, width - bubbleW - 2);
  const bubbleY = Math.max(last.y - bubbleH - 8, 0);

  return (
    <div style={{ marginTop: 16 }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="유가 추이 그래프">
        {ticks.map((tick, i) => {
          const y = yAt(tick);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#F2F4F6" strokeWidth={1} />
              <text x={padL - 8} y={y + 3} textAnchor="end" fontSize={10} fill="#B0B8C1">
                {Math.round(tick).toLocaleString("ko-KR")}
              </text>
            </g>
          );
        })}

        <path d={linePath} fill="none" stroke="#3182F6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        <circle cx={last.x} cy={last.y} r={4} fill="#3182F6" stroke="#FFFFFF" strokeWidth={2} />

        <rect
          x={bubbleX}
          y={bubbleY}
          width={bubbleW}
          height={bubbleH}
          rx={6}
          fill="#FFFFFF"
          stroke="#3182F6"
          strokeWidth={1}
        />
        <text
          x={bubbleX + bubbleW / 2}
          y={bubbleY + bubbleH / 2 + 4}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          fill="#3182F6"
        >
          {last.value.toLocaleString("ko-KR")}
        </text>

        {X_LABELS.map((label, i) => (
          <text
            key={label}
            x={padL + (i * plotW) / (X_LABELS.length - 1)}
            y={height - 6}
            textAnchor="middle"
            fontSize={10}
            fill="#B0B8C1"
          >
            {label}
          </text>
        ))}
      </svg>
    </div>
  );
}

function RegionSection({ regions }: { regions: RegionPrice[] }) {
  return (
    <div style={{ padding: "24px 20px 0" }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: "#191F28", marginBottom: 4 }}>지역별 평균 가격</div>
      <div>
        {regions.map((region) => (
          <RegionRow key={region.name} region={region} />
        ))}
      </div>
    </div>
  );
}

function RegionRow({ region }: { region: RegionPrice }) {
  const down = region.diff <= 0;
  const diffColor = down ? DOWN_COLOR : UP_COLOR;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 0",
        borderBottom: "1px solid #F2F4F6",
      }}
    >
      <span style={{ fontSize: 15, fontWeight: 600, color: "#333D4B" }}>{region.name}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: "#191F28" }}>{formatPrice(region.price)}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: diffColor, minWidth: 52, textAlign: "right" }}>
          {down ? "▼" : "▲"} {Math.abs(region.diff).toLocaleString("ko-KR")}원
        </span>
      </div>
    </div>
  );
}
