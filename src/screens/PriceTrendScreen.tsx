import { useState } from "react";

import type { PriceTrend, RegionPrice } from "../api/opinet";
import { ChevronDownIcon } from "../components/icons";
import { usePriceTrend } from "../hooks/usePriceTrend";
import { formatPrice } from "../lib/format";

type TrendFuel = "B027" | "D047" | "K015";

const FUEL_TABS: { code: TrendFuel; label: string }[] = [
  { code: "B027", label: "휘발유" },
  { code: "D047", label: "경유" },
  { code: "K015", label: "LPG" },
];

const DOWN_COLOR = "#0DAA5A";
const UP_COLOR = "#F04452";

/** "20260603" → "06.03" */
function formatDateLabel(yyyymmdd: string): string {
  if (yyyymmdd.length !== 8) return yyyymmdd;
  return `${yyyymmdd.slice(4, 6)}.${yyyymmdd.slice(6, 8)}`;
}

export function PriceTrendScreen() {
  const [fuel, setFuel] = useState<TrendFuel>("B027");
  const { trend, loading, errorMessage, reload } = usePriceTrend(fuel);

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
        <DropdownButton label="최근 7일" />
      </div>

      {loading ? (
        <StateMessage>유가 정보를 불러오고 있어요…</StateMessage>
      ) : errorMessage != null ? (
        <StateMessage actionLabel="다시 시도" onAction={reload}>
          {errorMessage}
        </StateMessage>
      ) : trend == null || trend.series.length === 0 ? (
        <StateMessage>표시할 유가 정보가 없어요.</StateMessage>
      ) : (
        <>
          <div style={{ padding: "8px 20px 0" }}>
            <PriceCard trend={trend} />
          </div>
          <RegionSection regions={trend.regions} />
          <div style={{ padding: "16px 20px", fontSize: 12, color: "#B0B8C1" }}>
            * 출처: 오피넷(한국석유공사). 지역별 변동은 전일 대비예요.
          </div>
        </>
      )}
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

function PriceCard({ trend }: { trend: PriceTrend }) {
  const down = trend.weeklyDiff <= 0;
  const diffColor = down ? DOWN_COLOR : UP_COLOR;

  return (
    <div style={{ border: "1px solid #EDF0F2", borderRadius: 16, padding: "18px 16px" }}>
      <div style={{ fontSize: 13, color: "#8B95A1" }}>전국 평균 가격</div>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: "#3182F6" }}>{formatPrice(trend.avgPrice)}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#8B95A1" }}>L당</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: diffColor }}>
            {down ? "▼" : "▲"} {Math.abs(trend.weeklyDiff).toLocaleString("ko-KR")}원
          </div>
          <div style={{ fontSize: 12, color: "#8B95A1", marginTop: 2 }}>7일 전 대비</div>
        </div>
      </div>

      <TrendChart series={trend.series.map((p) => p.price)} labels={trend.series.map((p) => formatDateLabel(p.date))} />
    </div>
  );
}

function TrendChart({ series, labels }: { series: number[]; labels: string[] }) {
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
  const margin = Math.max((dataMax - dataMin) * 0.5, 10);
  const lo = Math.floor((dataMin - margin) / 10) * 10;
  const hi = Math.ceil((dataMax + margin) / 10) * 10;
  const span = Math.max(hi - lo, 1);

  const denom = Math.max(series.length - 1, 1);
  const xAt = (index: number) => padL + (index * plotW) / denom;
  const yAt = (value: number) => padT + (1 - (value - lo) / span) * plotH;

  const points = series.map((value, index) => ({ x: xAt(index), y: yAt(value), value }));
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  const ticks = [hi, hi - span / 3, lo + span / 3, lo];
  const last = points[points.length - 1];

  const bubbleW = 54;
  const bubbleH = 22;
  const bubbleX = Math.min(Math.max(last.x - bubbleW / 2, padL), width - bubbleW - 2);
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

        {labels.map((label, i) => (
          <text key={`${label}-${i}`} x={xAt(i)} y={height - 6} textAnchor="middle" fontSize={10} fill="#B0B8C1">
            {label}
          </text>
        ))}
      </svg>
    </div>
  );
}

function StateMessage({
  children,
  actionLabel,
  onAction,
}: {
  children: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        padding: "64px 24px",
        textAlign: "center",
        color: "#8B95A1",
        fontSize: 15,
      }}
    >
      <div>{children}</div>
      {actionLabel != null && onAction != null && (
        <button
          type="button"
          onClick={onAction}
          style={{
            border: "none",
            borderRadius: 10,
            backgroundColor: "#F2F4F6",
            color: "#333D4B",
            fontSize: 14,
            fontWeight: 700,
            padding: "10px 18px",
            cursor: "pointer",
          }}
        >
          {actionLabel}
        </button>
      )}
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
