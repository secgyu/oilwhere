import { useMemo, useState } from "react";

import type { PriceTrend, RegionPrice } from "../api/opinet";
import { ChevronDownIcon } from "../components/icons";
import { NearbyCompare } from "../components/NearbyCompare";
import { usePriceTrend } from "../hooks/usePriceTrend";
import { formatAvgPrice, formatDiff } from "../lib/format";

type PriceView = "compare" | "trend";

interface PriceTrendScreenProps {
  onSelectStation: (stationId: string) => void;
}

type TrendFuel = "B027" | "B034" | "D047" | "K015";

const FUEL_TABS: { code: TrendFuel; label: string }[] = [
  { code: "B027", label: "휘발유" },
  { code: "B034", label: "고급휘발유" },
  { code: "D047", label: "경유" },
  { code: "K015", label: "LPG" },
];

const PERIODS: { days: number; label: string }[] = [
  { days: 7, label: "최근 7일" },
  { days: 5, label: "최근 5일" },
  { days: 3, label: "최근 3일" },
];

const ALL_REGION = "전국";

const DOWN_COLOR = "var(--positive)";
const UP_COLOR = "var(--danger)";

/** "20260603" → "06.03" */
function formatDateLabel(yyyymmdd: string): string {
  if (yyyymmdd.length !== 8) return yyyymmdd;
  return `${yyyymmdd.slice(4, 6)}.${yyyymmdd.slice(6, 8)}`;
}

export function PriceTrendScreen({ onSelectStation }: PriceTrendScreenProps) {
  const [view, setView] = useState<PriceView>("compare");
  const [fuel, setFuel] = useState<TrendFuel>("B027");
  const [region, setRegion] = useState<string>(ALL_REGION);
  const [days, setDays] = useState<number>(7);
  const [helpOpen, setHelpOpen] = useState(false);
  const { trend, loading, errorMessage, reload } = usePriceTrend(fuel);

  const regionOptions = useMemo(() => [ALL_REGION, ...(trend?.regions.map((r) => r.name) ?? [])], [trend]);
  const isNationwide = region === ALL_REGION;
  const selectedRegion = isNationwide ? null : (trend?.regions.find((r) => r.name === region) ?? null);
  const periodLabel = PERIODS.find((p) => p.days === days)?.label ?? "최근 7일";

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "var(--bg)",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          height: 56,
          padding: "0 20px",
        }}
      >
        <ViewSegment value={view} onChange={setView} />
        {view === "trend" && (
          <button
            type="button"
            aria-label="도움말"
            onClick={() => setHelpOpen((prev) => !prev)}
            style={{
              flexShrink: 0,
              width: 26,
              height: 26,
              borderRadius: 13,
              border: "none",
              backgroundColor: helpOpen ? "var(--primary)" : "var(--fill)",
              color: helpOpen ? "var(--on-accent)" : "var(--text-muted)",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ?
          </button>
        )}
      </header>

      {view === "compare" ? (
        <NearbyCompare onSelectStation={onSelectStation} />
      ) : (
        <>
          {helpOpen && <HelpPanel />}

          <FuelTabs value={fuel} onChange={setFuel} />

          <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 20px 8px" }}>
            <Dropdown value={region} options={regionOptions} onSelect={setRegion} />
            {isNationwide && (
              <Dropdown
                value={periodLabel}
                options={PERIODS.map((p) => p.label)}
                onSelect={(label) => setDays(PERIODS.find((p) => p.label === label)?.days ?? 7)}
              />
            )}
          </div>

          {trend != null && trend.series.length > 0 ? (
            isNationwide ? (
              <>
                <div style={{ padding: "8px 20px 0" }}>
                  <PriceCard trend={trend} days={days} periodLabel={periodLabel} />
                </div>
                <RegionSection regions={trend.regions} onSelect={setRegion} />
                <div style={{ padding: "16px 20px", fontSize: 12, color: "var(--text-faint)" }}>
                  * 출처: 오피넷(한국석유공사). 지역별 변동은 전일 대비예요.
                </div>
              </>
            ) : selectedRegion != null ? (
              <div style={{ padding: "8px 20px 0" }}>
                <RegionDetailCard region={selectedRegion} onShowNationwide={() => setRegion(ALL_REGION)} />
              </div>
            ) : (
              <StateMessage actionLabel="전국 보기" onAction={() => setRegion(ALL_REGION)}>
                선택한 지역 정보를 찾을 수 없어요.
              </StateMessage>
            )
          ) : loading ? (
            <StateMessage>유가 정보를 불러오고 있어요…</StateMessage>
          ) : errorMessage != null ? (
            <StateMessage actionLabel="다시 시도" onAction={reload}>
              {errorMessage}
            </StateMessage>
          ) : (
            <StateMessage>표시할 유가 정보가 없어요.</StateMessage>
          )}
        </>
      )}
    </div>
  );
}

function ViewSegment({ value, onChange }: { value: PriceView; onChange: (view: PriceView) => void }) {
  const items: { key: PriceView; label: string }[] = [
    { key: "compare", label: "비교" },
    { key: "trend", label: "추이" },
  ];
  return (
    <div
      style={{
        display: "flex",
        gap: 2,
        padding: 3,
        borderRadius: 10,
        backgroundColor: "var(--fill)",
      }}
    >
      {items.map((item) => {
        const selected = item.key === value;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            style={{
              border: "none",
              borderRadius: 8,
              padding: "7px 18px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              color: selected ? "var(--text)" : "var(--text-muted)",
              backgroundColor: selected ? "var(--surface)" : "transparent",
              boxShadow: selected ? "0 1px 3px rgba(0,0,0,0.12)" : "none",
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

function HelpPanel() {
  return (
    <div
      style={{
        margin: "0 20px 4px",
        padding: 16,
        backgroundColor: "var(--fill)",
        borderRadius: 12,
        fontSize: 13,
        lineHeight: 1.7,
        color: "var(--text-sub)",
      }}
    >
      <div style={{ fontWeight: 700, color: "var(--text-strong)", marginBottom: 6 }}>유가추이는 이렇게 봐요</div>
      <div>• 데이터 출처는 오피넷(한국석유공사)이에요.</div>
      <div>• 전국 그래프는 최근 일별 평균가 추이예요. 기간은 7·5·3일로 바꿀 수 있어요.</div>
      <div>• 지역을 고르면 해당 시도의 현재 평균가와 전일 대비 변동을 보여줘요.</div>
      <div>
        • 색상은 <span style={{ color: DOWN_COLOR, fontWeight: 700 }}>하락</span> /{" "}
        <span style={{ color: UP_COLOR, fontWeight: 700 }}>상승</span>을 뜻해요.
      </div>
    </div>
  );
}

function FuelTabs({ value, onChange }: { value: TrendFuel; onChange: (fuel: TrendFuel) => void }) {
  return (
    <div style={{ display: "flex", borderBottom: "1px solid var(--line)" }}>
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
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              color: selected ? "var(--primary)" : "var(--text-muted)",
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
                  backgroundColor: "var(--primary)",
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

function Dropdown({
  value,
  options,
  onSelect,
}: {
  value: string;
  options: string[];
  onSelect: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          border: "1px solid var(--border)",
          borderRadius: 8,
          backgroundColor: "var(--surface)",
          padding: "7px 10px",
          fontSize: 13,
          fontWeight: 600,
          color: "var(--text-sub)",
          cursor: "pointer",
        }}
      >
        {value}
        <ChevronDownIcon size={14} color="var(--text-muted)" />
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              zIndex: 11,
              marginTop: 4,
              backgroundColor: "var(--surface)",
              borderRadius: 12,
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              padding: 6,
              minWidth: 124,
              maxHeight: 264,
              overflowY: "auto",
            }}
          >
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onSelect(option);
                  setOpen(false);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  border: "none",
                  background: option === value ? "var(--fill)" : "transparent",
                  borderRadius: 8,
                  padding: "10px 12px",
                  fontSize: 13,
                  fontWeight: 600,
                  color: option === value ? "var(--primary)" : "var(--text-strong)",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {option}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function PriceCard({ trend, days, periodLabel }: { trend: PriceTrend; days: number; periodLabel: string }) {
  const series = trend.series.slice(-days);
  const latest = series.length > 0 ? series[series.length - 1].price : 0;
  const diff = series.length >= 2 ? latest - series[0].price : 0;
  const down = diff <= 0;
  const diffColor = down ? DOWN_COLOR : UP_COLOR;

  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: 16, padding: "18px 16px" }}>
      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>전국 평균 가격 · {periodLabel}</div>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: "var(--primary)" }}>{formatAvgPrice(latest)}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>L당</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: diffColor }}>
            {down ? "▼" : "▲"} {formatDiff(diff)}원
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>기간 변동</div>
        </div>
      </div>

      <TrendChart series={series.map((p) => p.price)} labels={series.map((p) => formatDateLabel(p.date))} />
    </div>
  );
}

function RegionDetailCard({ region, onShowNationwide }: { region: RegionPrice; onShowNationwide: () => void }) {
  const down = region.diff <= 0;
  const diffColor = down ? DOWN_COLOR : UP_COLOR;

  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: 16, padding: "18px 16px" }}>
      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{region.name} 평균 가격</div>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: "var(--primary)" }}>{formatAvgPrice(region.price)}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>L당</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: diffColor }}>
            {down ? "▼" : "▲"} {formatDiff(region.diff)}원
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>전일 대비</div>
        </div>
      </div>

      <div
        style={{
          marginTop: 16,
          padding: "12px 14px",
          backgroundColor: "var(--fill)",
          borderRadius: 12,
          fontSize: 12,
          lineHeight: 1.6,
          color: "var(--text-muted)",
        }}
      >
        지역별 일별 추이 그래프는 오피넷에서 제공하지 않아요.{" "}
        <button
          type="button"
          onClick={onShowNationwide}
          style={{
            border: "none",
            background: "transparent",
            padding: 0,
            color: "var(--primary)",
            fontWeight: 700,
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          전국 추이 보기
        </button>
      </div>
    </div>
  );
}

function TrendChart({ series, labels }: { series: number[]; labels: string[] }) {
  const width = 340;
  const height = 200;
  const padL = 50;
  const padR = 18;
  const padT = 16;
  const padB = 24;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const dataMin = Math.min(...series);
  const dataMax = Math.max(...series);
  // 일별 변동이 1원 미만이라 10원 격자에 스냅하면 선이 평평해 보여요. 데이터 범위에 맞춰 자동 스케일해요.
  const margin = Math.max((dataMax - dataMin) * 0.6, 0.5);
  const lo = dataMin - margin;
  const hi = dataMax + margin;
  const span = Math.max(hi - lo, 0.01);

  const denom = Math.max(series.length - 1, 1);
  const xAt = (index: number) => padL + (index * plotW) / denom;
  const yAt = (value: number) => padT + (1 - (value - lo) / span) * plotH;

  const points = series.map((value, index) => ({ x: xAt(index), y: yAt(value), value }));
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  const ticks = [hi, hi - span / 3, lo + span / 3, lo];
  const last = points[points.length - 1];
  const fmt1 = (value: number) => value.toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const bubbleW = 58;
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
              <line x1={padL} y1={y} x2={width - padR} y2={y} strokeWidth={1} style={{ stroke: "var(--line)" }} />
              <text x={padL - 8} y={y + 3} textAnchor="end" fontSize={10} style={{ fill: "var(--text-faint)" }}>
                {fmt1(tick)}
              </text>
            </g>
          );
        })}

        <path d={linePath} fill="none" stroke="#3182F6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        <circle cx={last.x} cy={last.y} r={4} fill="#3182F6" strokeWidth={2} style={{ stroke: "var(--surface)" }} />

        <rect
          x={bubbleX}
          y={bubbleY}
          width={bubbleW}
          height={bubbleH}
          rx={6}
          stroke="#3182F6"
          strokeWidth={1}
          style={{ fill: "var(--surface)" }}
        />
        <text
          x={bubbleX + bubbleW / 2}
          y={bubbleY + bubbleH / 2 + 4}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          fill="#3182F6"
        >
          {fmt1(last.value)}
        </text>

        {labels.map((label, i) => (
          <text
            key={`${label}-${i}`}
            x={xAt(i)}
            y={height - 6}
            textAnchor="middle"
            fontSize={10}
            style={{ fill: "var(--text-faint)" }}
          >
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
        color: "var(--text-muted)",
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
            backgroundColor: "var(--fill)",
            color: "var(--text-strong)",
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

function RegionSection({ regions, onSelect }: { regions: RegionPrice[]; onSelect: (name: string) => void }) {
  return (
    <div style={{ padding: "24px 20px 0" }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>지역별 평균 가격</div>
      <div>
        {regions.map((region) => (
          <RegionRow key={region.name} region={region} onClick={() => onSelect(region.name)} />
        ))}
      </div>
    </div>
  );
}

function RegionRow({ region, onClick }: { region: RegionPrice; onClick: () => void }) {
  const down = region.diff <= 0;
  const diffColor = down ? DOWN_COLOR : UP_COLOR;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        border: "none",
        background: "transparent",
        padding: "14px 0",
        borderBottom: "1px solid var(--line)",
        cursor: "pointer",
      }}
    >
      <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text-strong)" }}>{region.name}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{formatAvgPrice(region.price)}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: diffColor, minWidth: 56, textAlign: "right" }}>
          {down ? "▼" : "▲"} {formatDiff(region.diff)}원
        </span>
      </div>
    </button>
  );
}
