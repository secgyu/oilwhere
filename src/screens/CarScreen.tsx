import { useState } from "react";

import { searchByMaker, searchByModel, type CarEfficiency } from "../api/carEfficiency";
import { CAR_BRANDS, POPULAR_MODELS } from "../config/carPresets";
import { FUEL_TYPES, fuelLabel, type FuelCode } from "../config/fuels";
import { usePriceTrend } from "../hooks/usePriceTrend";
import { carStore, useCarProfile, type CarProfile } from "../lib/car";
import { formatPrice } from "../lib/format";

const DOWN_COLOR = "var(--positive)";
const UP_COLOR = "var(--danger)";

export function CarScreen() {
  const car = useCarProfile();
  const [editing, setEditing] = useState(false);

  const showEditor = car == null || editing;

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
          height: 56,
          padding: "0 20px",
          backgroundColor: "var(--bg)",
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: "var(--text)" }}>내 차</span>
        {car != null && !editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            style={{
              border: "none",
              background: "transparent",
              fontSize: 15,
              fontWeight: 600,
              color: "var(--primary)",
              cursor: "pointer",
              padding: 4,
            }}
          >
            차량 변경
          </button>
        )}
      </header>

      <div style={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 12 }}>
        {showEditor ? (
          <CarEditor
            initial={car}
            onSave={(profile) => {
              carStore.save(profile);
              setEditing(false);
            }}
            onCancel={car != null ? () => setEditing(false) : undefined}
          />
        ) : (
          <>
            <VehicleCard car={car} />
            <FuelPriceCard car={car} />
            <button
              type="button"
              onClick={() => {
                if (window.confirm("등록한 차량을 삭제할까요?")) carStore.clear();
              }}
              style={{
                marginTop: 4,
                width: "100%",
                border: "1px solid var(--border)",
                borderRadius: 12,
                background: "transparent",
                color: "var(--danger)",
                fontSize: 15,
                fontWeight: 700,
                padding: "13px 0",
                cursor: "pointer",
              }}
            >
              차량 제거
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function VehicleCard({ car }: { car: CarProfile }) {
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 18,
        padding: "20px 20px 22px",
        background: "linear-gradient(135deg, #4593FC 0%, #2272EB 100%)",
        color: "#FFFFFF",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>내 차 정보</span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "#FFFFFF",
            backgroundColor: "rgba(255,255,255,0.22)",
            borderRadius: 6,
            padding: "3px 8px",
          }}
        >
          대표차량
        </span>
      </div>

      <div style={{ marginTop: 14, fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>
        {car.plate || car.model || "차량 미등록"}
      </div>
      <div style={{ marginTop: 4, fontSize: 14, color: "rgba(255,255,255,0.85)" }}>
        {[car.maker, car.model].filter(Boolean).join(" ") || fuelLabel(car.fuel)}
        {car.maker || car.model ? ` · ${fuelLabel(car.fuel)}` : ""}
        {car.efficiencyKmL != null ? ` · 복합 ${car.efficiencyKmL}km/L` : ""}
      </div>

      <div style={{ position: "absolute", right: 14, bottom: 12, opacity: 0.95 }}>
        <CarIllustration />
      </div>
    </div>
  );
}

function CarIllustration() {
  return (
    <svg width="118" height="60" viewBox="0 0 118 60" fill="none" aria-hidden>
      <ellipse cx="59" cy="54" rx="52" ry="5" fill="rgba(0,0,0,0.12)" />
      <path
        d="M10 40 L20 24 C23 19 28 17 34 17 L74 17 C80 17 85 19 90 24 L102 34 C108 36 110 38 110 43 L110 44 C110 46 108 47 106 47 L14 47 C11 47 9 45 9 42 Z"
        fill="#FFFFFF"
      />
      <path d="M34 21 L70 21 C75 21 79 23 83 27 L90 33 L40 33 L34 21 Z" fill="#BBD5FF" />
      <rect x="38" y="23" width="22" height="9" rx="2" fill="#E8F1FF" />
      <circle cx="34" cy="47" r="10" fill="#1F2A44" />
      <circle cx="34" cy="47" r="4.5" fill="#FFFFFF" />
      <circle cx="88" cy="47" r="10" fill="#1F2A44" />
      <circle cx="88" cy="47" r="4.5" fill="#FFFFFF" />
    </svg>
  );
}

function FuelPriceCard({ car }: { car: CarProfile }) {
  const { trend, loading, errorMessage } = usePriceTrend(car.fuel);
  const avg = trend?.avgPrice ?? 0;
  const eff = car.efficiencyKmL ?? null;

  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-sub)" }}>내 차 유종 평균가</span>
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: "var(--primary)",
            backgroundColor: "var(--primary-weak)",
            borderRadius: 6,
            padding: "3px 8px",
          }}
        >
          {fuelLabel(car.fuel)}
        </span>
      </div>

      {loading ? (
        <div style={{ padding: "20px 0", fontSize: 14, color: "var(--text-muted)", textAlign: "center" }}>
          불러오는 중…
        </div>
      ) : errorMessage != null || trend == null || trend.series.length === 0 ? (
        <div style={{ padding: "20px 0", fontSize: 14, color: "var(--text-muted)", textAlign: "center" }}>
          평균가 정보를 불러오지 못했어요.
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 10 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: "var(--text)" }}>{formatPrice(avg)}</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>/ L</span>
            </div>
            <WeeklyDiff diff={trend.weeklyDiff} />
          </div>
          <div style={{ marginTop: 12 }}>
            <Sparkline series={trend.series.map((point) => point.price)} />
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: "var(--text-faint)" }}>
            전국 평균 · 최근 7일 · 출처 오피넷
          </div>

          {eff != null && avg > 0 && <CostEstimate efficiencyKmL={eff} pricePerL={avg} />}
          {eff == null && (
            <div style={{ marginTop: 14, fontSize: 12, color: "var(--text-faint)", lineHeight: 1.5 }}>
              차량을 검색해서 등록하면 공인연비로 주행 비용을 계산해드려요.
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function CostEstimate({ efficiencyKmL, pricePerL }: { efficiencyKmL: number; pricePerL: number }) {
  const per100km = Math.round((100 / efficiencyKmL) * pricePerL);
  const per10kWon = Math.round((10000 / pricePerL) * efficiencyKmL);

  return (
    <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-strong)", marginBottom: 10 }}>
        복합연비 {efficiencyKmL}km/L 기준 예상 비용
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <StatBox label="100km 주행 비용" value={`${per100km.toLocaleString("ko-KR")}원`} />
        <StatBox label="1만원 주행 거리" value={`${per10kWon.toLocaleString("ko-KR")}km`} />
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ flex: 1, backgroundColor: "var(--fill)", borderRadius: 12, padding: "12px 14px" }}>
      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</div>
      <div style={{ marginTop: 4, fontSize: 18, fontWeight: 800, color: "var(--text)" }}>{value}</div>
    </div>
  );
}

function WeeklyDiff({ diff }: { diff: number }) {
  const down = diff <= 0;
  const color = down ? DOWN_COLOR : UP_COLOR;
  return (
    <div style={{ textAlign: "right" }}>
      <div style={{ fontSize: 15, fontWeight: 700, color }}>
        {down ? "▼" : "▲"} {Math.abs(diff).toLocaleString("ko-KR")}원
      </div>
      <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>7일 전 대비</div>
    </div>
  );
}

function Sparkline({ series }: { series: number[] }) {
  const width = 300;
  const height = 56;
  const pad = 6;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = Math.max(max - min, 0.1);
  const denom = Math.max(series.length - 1, 1);

  const points = series.map((value, index) => {
    const x = pad + (index * (width - pad * 2)) / denom;
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return { x, y };
  });
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const last = points[points.length - 1];

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden>
      <path d={path} fill="none" stroke="#3182F6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r={3} fill="#3182F6" strokeWidth={2} style={{ stroke: "var(--surface)" }} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 차량 검색 · 등록
// ---------------------------------------------------------------------------

function CarEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: CarProfile | null;
  onSave: (profile: CarProfile) => void;
  onCancel?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CarEfficiency[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<CarEfficiency | null>(null);
  const [manual, setManual] = useState(false);

  const runSearch = async (run: () => Promise<CarEfficiency[]>) => {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const list = await run();
      setResults(list);
      if (list.length === 0) setError("검색 결과가 없어요. 다른 키워드로 찾아보거나 직접 입력해 주세요.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "검색 중 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  };

  const searchModel = (model: string) => {
    setQuery(model);
    void runSearch(() => searchByModel(model));
  };

  if (picked != null) {
    return <ConfirmCard car={picked} initial={initial} onBack={() => setPicked(null)} onSave={onSave} />;
  }

  if (manual) {
    return <ManualCard initial={initial} onBack={() => setManual(false)} onSave={onSave} onCancel={onCancel} />;
  }

  return (
    <Card>
      <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>내 차 설정</div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) void runSearch(() => searchByModel(query.trim()));
        }}
        style={{ marginTop: 14, display: "flex", gap: 8 }}
      >
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="차량을 검색하세요 (예: 아반떼)"
          style={{
            flex: 1,
            boxSizing: "border-box",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: "12px 14px",
            fontSize: 15,
            color: "var(--text)",
            backgroundColor: "var(--surface)",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            border: "none",
            borderRadius: 12,
            backgroundColor: "var(--primary)",
            color: "var(--on-accent)",
            fontSize: 14,
            fontWeight: 700,
            padding: "0 16px",
            cursor: "pointer",
          }}
        >
          검색
        </button>
      </form>

      <button
        type="button"
        onClick={() => setManual(true)}
        style={{
          marginTop: 8,
          border: "none",
          background: "transparent",
          padding: 0,
          fontSize: 13,
          fontWeight: 600,
          color: "var(--text-muted)",
          cursor: "pointer",
        }}
      >
        내 차가 목록에 없나요? 직접 입력
      </button>

      {loading ? (
        <div style={{ padding: "28px 0", textAlign: "center", fontSize: 14, color: "var(--text-muted)" }}>
          차량을 찾고 있어요…
        </div>
      ) : results != null ? (
        <ResultList results={results} error={error} onPick={setPicked} />
      ) : (
        <>
          <ChipSection title="인기 차량">
            {POPULAR_MODELS.map((model) => (
              <Chip key={model} label={model} onClick={() => searchModel(model)} />
            ))}
          </ChipSection>

          <ChipSection title="브랜드별 찾기">
            {CAR_BRANDS.map((brand) => (
              <Chip
                key={brand}
                label={brand}
                onClick={() => {
                  setQuery("");
                  void runSearch(() => searchByMaker(brand));
                }}
              />
            ))}
          </ChipSection>
        </>
      )}

      {onCancel != null && (
        <button
          type="button"
          onClick={onCancel}
          style={{
            marginTop: 18,
            width: "100%",
            border: "none",
            borderRadius: 12,
            backgroundColor: "var(--fill)",
            color: "var(--text-sub)",
            fontSize: 15,
            fontWeight: 700,
            padding: "13px 0",
            cursor: "pointer",
          }}
        >
          취소
        </button>
      )}
    </Card>
  );
}

function ResultList({
  results,
  error,
  onPick,
}: {
  results: CarEfficiency[];
  error: string | null;
  onPick: (car: CarEfficiency) => void;
}) {
  if (results.length === 0) {
    return (
      <div
        style={{ padding: "28px 0", textAlign: "center", fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6 }}
      >
        {error ?? "검색 결과가 없어요."}
      </div>
    );
  }

  return (
    <div style={{ marginTop: 14 }}>
      {results.map((car) => (
        <button
          key={car.id}
          type="button"
          onClick={() => onPick(car)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            width: "100%",
            textAlign: "left",
            border: "none",
            background: "transparent",
            padding: "14px 0",
            borderBottom: "1px solid var(--line)",
            cursor: "pointer",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "var(--text)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {car.model}
            </div>
            <div style={{ marginTop: 2, fontSize: 12, color: "var(--text-muted)" }}>
              {[car.maker, car.fuelType].filter(Boolean).join(" · ") || "정보 없음"}
            </div>
          </div>
          <span style={{ flexShrink: 0, fontSize: 13, fontWeight: 700, color: "var(--primary)" }}>
            {car.combinedKmL != null ? `${car.combinedKmL}km/L` : "연비 정보 없음"}
          </span>
        </button>
      ))}
    </div>
  );
}

function ConfirmCard({
  car,
  initial,
  onBack,
  onSave,
}: {
  car: CarEfficiency;
  initial: CarProfile | null;
  onBack: () => void;
  onSave: (profile: CarProfile) => void;
}) {
  const [fuel, setFuel] = useState<FuelCode>(car.fuel ?? initial?.fuel ?? "B027");
  const [plate, setPlate] = useState(initial?.plate ?? "");

  // 전기/수소차는 유가(원/L) 기반 계산이 의미가 없어 연비를 저장하지 않아요.
  const efficiencyKmL = car.fuel != null && car.combinedKmL != null ? car.combinedKmL : undefined;

  return (
    <Card>
      <button
        type="button"
        onClick={onBack}
        style={{
          border: "none",
          background: "transparent",
          padding: 0,
          fontSize: 13,
          fontWeight: 600,
          color: "var(--text-muted)",
          cursor: "pointer",
        }}
      >
        ← 목록으로
      </button>

      <div style={{ marginTop: 12, fontSize: 18, fontWeight: 800, color: "var(--text)" }}>{car.model}</div>
      <div style={{ marginTop: 4, fontSize: 13, color: "var(--text-muted)" }}>
        {[car.maker, car.fuelType].filter(Boolean).join(" · ")}
        {car.combinedKmL != null ? ` · 복합 ${car.combinedKmL}km/L` : ""}
      </div>

      {car.fuel == null && (
        <div style={{ marginTop: 10, fontSize: 12, color: "var(--text-faint)", lineHeight: 1.5 }}>
          전기·수소차는 유가 기반 비용 계산을 지원하지 않아요. 유종만 선택해 등록돼요.
        </div>
      )}

      <FieldLabel>유종</FieldLabel>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {FUEL_TYPES.map((type) => {
          const selected = type.code === fuel;
          return (
            <button
              key={type.code}
              type="button"
              onClick={() => setFuel(type.code)}
              style={{
                border: selected ? "none" : "1px solid var(--border)",
                borderRadius: 18,
                padding: "8px 14px",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                color: selected ? "var(--on-accent)" : "var(--text-sub)",
                backgroundColor: selected ? "var(--primary)" : "var(--surface)",
              }}
            >
              {type.label}
            </button>
          );
        })}
      </div>

      <FieldLabel>차량 번호 (선택)</FieldLabel>
      <TextInput value={plate} onChange={setPlate} placeholder="예: 12가 3456" />

      <button
        type="button"
        onClick={() =>
          onSave({ fuel, model: car.model, plate: plate.trim(), maker: car.maker || undefined, efficiencyKmL })
        }
        style={{
          marginTop: 20,
          width: "100%",
          border: "none",
          borderRadius: 12,
          backgroundColor: "var(--primary)",
          color: "var(--on-accent)",
          fontSize: 15,
          fontWeight: 700,
          padding: "14px 0",
          cursor: "pointer",
        }}
      >
        이 차로 등록
      </button>
    </Card>
  );
}

function ManualCard({
  initial,
  onBack,
  onSave,
  onCancel,
}: {
  initial: CarProfile | null;
  onBack: () => void;
  onSave: (profile: CarProfile) => void;
  onCancel?: () => void;
}) {
  const [fuel, setFuel] = useState<FuelCode>(initial?.fuel ?? "B027");
  const [model, setModel] = useState(initial?.model ?? "");
  const [plate, setPlate] = useState(initial?.plate ?? "");

  return (
    <Card>
      <button
        type="button"
        onClick={onBack}
        style={{
          border: "none",
          background: "transparent",
          padding: 0,
          fontSize: 13,
          fontWeight: 600,
          color: "var(--text-muted)",
          cursor: "pointer",
        }}
      >
        ← 검색으로
      </button>

      <div style={{ marginTop: 12, fontSize: 16, fontWeight: 700, color: "var(--text)" }}>직접 입력</div>
      <div style={{ marginTop: 4, fontSize: 12, color: "var(--text-faint)", lineHeight: 1.5 }}>
        직접 입력하면 연비 기반 비용 계산은 제공되지 않아요.
      </div>

      <FieldLabel>유종</FieldLabel>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {FUEL_TYPES.map((type) => {
          const selected = type.code === fuel;
          return (
            <button
              key={type.code}
              type="button"
              onClick={() => setFuel(type.code)}
              style={{
                border: selected ? "none" : "1px solid var(--border)",
                borderRadius: 18,
                padding: "8px 14px",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                color: selected ? "var(--on-accent)" : "var(--text-sub)",
                backgroundColor: selected ? "var(--primary)" : "var(--surface)",
              }}
            >
              {type.label}
            </button>
          );
        })}
      </div>

      <FieldLabel>차종·모델 (선택)</FieldLabel>
      <TextInput value={model} onChange={setModel} placeholder="예: 아반떼 CN7" />

      <FieldLabel>차량 번호 (선택)</FieldLabel>
      <TextInput value={plate} onChange={setPlate} placeholder="예: 12가 3456" />

      <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
        {onCancel != null && (
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              border: "none",
              borderRadius: 12,
              backgroundColor: "var(--fill)",
              color: "var(--text-sub)",
              fontSize: 15,
              fontWeight: 700,
              padding: "13px 0",
              cursor: "pointer",
            }}
          >
            취소
          </button>
        )}
        <button
          type="button"
          onClick={() => onSave({ fuel, model: model.trim(), plate: plate.trim() })}
          style={{
            flex: 2,
            border: "none",
            borderRadius: 12,
            backgroundColor: "var(--primary)",
            color: "var(--on-accent)",
            fontSize: 15,
            fontWeight: 700,
            padding: "13px 0",
            cursor: "pointer",
          }}
        >
          저장
        </button>
      </div>
    </Card>
  );
}

function ChipSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-strong)", marginBottom: 10 }}>{title}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{children}</div>
    </div>
  );
}

function Chip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: "1px solid var(--border)",
        borderRadius: 18,
        padding: "8px 14px",
        fontSize: 14,
        fontWeight: 600,
        color: "var(--text-sub)",
        backgroundColor: "var(--surface)",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 18, marginBottom: 8, fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}>
      {children}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%",
        boxSizing: "border-box",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "13px 14px",
        fontSize: 15,
        color: "var(--text)",
        outline: "none",
        backgroundColor: "var(--surface)",
      }}
    />
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        borderRadius: 16,
        padding: "18px 18px",
        boxShadow: "0 1px 6px rgba(0,0,0,0.04)",
      }}
    >
      {children}
    </div>
  );
}
