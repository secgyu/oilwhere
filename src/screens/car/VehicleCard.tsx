import { fuelLabel } from "../../config/fuels";
import type { CarProfile } from "../../lib/car";

export function VehicleCard({ car }: { car: CarProfile }) {
  const subtitle = [car.maker, car.model].filter(Boolean).join(" ") || fuelLabel(car.fuel);
  const fuelSuffix = car.maker || car.model ? ` · ${fuelLabel(car.fuel)}` : "";
  const efficiencySuffix = car.efficiencyKmL != null ? ` · 복합 ${car.efficiencyKmL}km/L` : "";

  return (
    <div
      css={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 18,
        padding: "20px 20px 22px",
        background: "linear-gradient(135deg, #4593FC 0%, #2272EB 100%)",
        color: "#FFFFFF",
      }}
    >
      <div css={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span css={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>내 차 정보</span>
        <span
          css={{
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

      <div css={{ marginTop: 14, fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>
        {car.plate || car.model || "차량 미등록"}
      </div>
      <div css={{ marginTop: 4, fontSize: 14, color: "rgba(255,255,255,0.85)" }}>
        {subtitle}
        {fuelSuffix}
        {efficiencySuffix}
      </div>

      <div css={{ position: "absolute", right: 14, bottom: 12, opacity: 0.95 }}>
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
