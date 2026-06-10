import { ChevronRightIcon, FuelPumpIcon, InfoIcon } from "../components/icons";

/** 내 차 목업 데이터 (실제 차량 연동 전) */
const CAR = {
  plate: "12가 3456",
  fuel: "휘발유",
  size: "경차",
  fuelPercent: 65,
  fuelLiters: 26,
  efficiency: 16.8,
  efficiencySeries: [15.9, 16.4, 16.1, 16.8, 17.2, 16.6, 16.8],
  totalDistance: 12456,
  estimatedRange: 120,
};

export function CarScreen() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#F7F8FA",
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
          backgroundColor: "#F7F8FA",
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: "#191F28" }}>내 차</span>
        <button
          type="button"
          style={{
            border: "none",
            background: "transparent",
            fontSize: 15,
            fontWeight: 600,
            color: "#8B95A1",
            cursor: "pointer",
            padding: 4,
          }}
        >
          차량 관리
        </button>
      </header>

      <div style={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 12 }}>
        <VehicleCard />
        <FuelCard />
        <EfficiencyCard />
        <DistanceCard />
        <RefuelAlert />
      </div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: "18px 18px",
        boxShadow: "0 1px 6px rgba(0,0,0,0.04)",
      }}
    >
      {children}
    </div>
  );
}

function VehicleCard() {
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

      <div style={{ marginTop: 14, fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>{CAR.plate}</div>
      <div style={{ marginTop: 4, fontSize: 14, color: "rgba(255,255,255,0.85)" }}>
        {CAR.fuel} · {CAR.size}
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

function FuelCard() {
  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#4E5968" }}>연료 잔량</span>
        <InfoIcon size={14} color="#B0B8C1" />
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 8 }}>
        <span style={{ fontSize: 26, fontWeight: 800, color: "#191F28" }}>{CAR.fuelPercent}%</span>
        <span style={{ fontSize: 14, color: "#8B95A1" }}>(약 {CAR.fuelLiters}L)</span>
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ height: 8, borderRadius: 4, backgroundColor: "#EDF0F2", overflow: "hidden" }}>
          <div
            style={{
              width: `${CAR.fuelPercent}%`,
              height: "100%",
              borderRadius: 4,
              background: "linear-gradient(90deg, #4593FC, #2272EB)",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "#B0B8C1" }}>
          <span>E</span>
          <span>F</span>
        </div>
      </div>
    </Card>
  );
}

function EfficiencyCard() {
  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#4E5968" }}>평균 연비</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 8 }}>
            <span style={{ fontSize: 26, fontWeight: 800, color: "#191F28" }}>{CAR.efficiency}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#8B95A1" }}>km/L</span>
          </div>
          <div style={{ marginTop: 6, fontSize: 12, color: "#B0B8C1" }}>최근 30일 기준</div>
        </div>
        <Sparkline series={CAR.efficiencySeries} />
      </div>
    </Card>
  );
}

function Sparkline({ series }: { series: number[] }) {
  const width = 110;
  const height = 56;
  const pad = 6;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = Math.max(max - min, 0.1);

  const points = series.map((value, index) => {
    const x = pad + (index * (width - pad * 2)) / (series.length - 1);
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return { x, y };
  });
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const last = points[points.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <path d={path} fill="none" stroke="#3182F6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r={3} fill="#3182F6" stroke="#FFFFFF" strokeWidth={2} />
    </svg>
  );
}

function DistanceCard() {
  return (
    <Card>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#4E5968" }}>주행 거리</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 8 }}>
        <span style={{ fontSize: 26, fontWeight: 800, color: "#191F28" }}>
          {CAR.totalDistance.toLocaleString("ko-KR")}
        </span>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#8B95A1" }}>km</span>
      </div>
      <div style={{ marginTop: 6, fontSize: 12, color: "#B0B8C1" }}>총 누적 주행거리</div>
    </Card>
  );
}

function RefuelAlert() {
  return (
    <button
      type="button"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        textAlign: "left",
        border: "none",
        borderRadius: 16,
        backgroundColor: "#EAF2FF",
        padding: "16px 18px",
        cursor: "pointer",
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          flexShrink: 0,
          backgroundColor: "#3182F6",
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <FuelPumpIcon size={22} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#191F28" }}>주유 시기가 다가왔어요!</div>
        <div style={{ marginTop: 2, fontSize: 13, color: "#4E5968" }}>예상 주행 가능 거리 {CAR.estimatedRange}km</div>
      </div>
      <ChevronRightIcon size={20} color="#8B95A1" />
    </button>
  );
}
