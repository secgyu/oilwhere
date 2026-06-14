import { useState } from "react";

import { DraggableSheet } from "../../components/DraggableSheet";
import { StationMap } from "../../components/StationMap";
import { brandName, FUEL_TYPES } from "../../config/fuels";
import { distanceInMeters } from "../../lib/coords";
import { callPhone } from "../../lib/directions";
import { formatDistance, formatPrice } from "../../lib/format";
import { useUserLocation } from "../../lib/userLocation";
import type { Station, StationDetail } from "../../types";
import { ActionBar } from "./ActionBar";
import { DirectionsSheet } from "./DirectionsSheet";

export function DetailBody({ detail }: { detail: StationDetail }) {
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const userLocation = useUserLocation();

  const distanceText =
    detail.position != null && userLocation != null
      ? formatDistance(distanceInMeters(userLocation, detail.position))
      : null;

  const mapStation: Station | null =
    detail.position != null
      ? {
          id: detail.id,
          name: detail.name,
          brandCode: detail.brandCode,
          price: detail.prices.B027 ?? Object.values(detail.prices)[0] ?? 0,
          distance: 0,
          position: detail.position,
          isSelf: detail.isSelf,
        }
      : null;

  const hasAnyPrice = FUEL_TYPES.some((fuel) => detail.prices[fuel.code] > 0);

  return (
    <>
      {detail.position != null && mapStation != null && (
        <div css={{ position: "absolute", inset: 0 }}>
          <StationMap
            center={detail.position}
            stations={[mapStation]}
            highlightId={detail.id}
            height="100%"
            userLocation={userLocation}
            showCurrentLocation={userLocation != null}
            centerOffsetY={140}
            fitBottomPadding={340}
          />
        </div>
      )}

      <DraggableSheet
        title={detail.name}
        footer={
          <ActionBar
            tel={detail.tel}
            canNavigate={detail.position != null}
            onCall={() => callPhone(detail.tel)}
            onDirections={() => setDirectionsOpen(true)}
          />
        }
      >
        <div css={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span css={{ fontSize: 14, color: "var(--text-muted)" }}>{brandName(detail.brandCode)}</span>
          {detail.isSelf && <Tag>셀프</Tag>}
        </div>

        {distanceText != null && (
          <div
            css={{
              marginTop: 12,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              backgroundColor: "var(--fill)",
              borderRadius: 8,
              padding: "8px 12px",
              fontSize: 14,
              fontWeight: 600,
              color: "var(--text-sub)",
            }}
          >
            <PinDot />
            현재 위치에서 약 {distanceText}
          </div>
        )}

        <Section title="유종별 가격">
          <div css={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {FUEL_TYPES.filter((fuel) => detail.prices[fuel.code] > 0).map((fuel) => (
              <PriceRow key={fuel.code} label={fuel.label} price={detail.prices[fuel.code]} />
            ))}
            {!hasAnyPrice && <span css={{ fontSize: 14, color: "var(--text-muted)" }}>가격 정보가 없어요.</span>}
          </div>
        </Section>

        <Section title="기본 정보">
          <InfoRow label="주소" value={detail.address} />
          {detail.tel && <InfoRow label="전화" value={detail.tel} />}
          <InfoRow label="편의시설" value={facilityText(detail)} />
        </Section>
      </DraggableSheet>

      {directionsOpen && detail.position != null && (
        <DirectionsSheet name={detail.name} position={detail.position} onClose={() => setDirectionsOpen(false)} />
      )}
    </>
  );
}

function PinDot() {
  return (
    <span
      css={{
        width: 8,
        height: 8,
        borderRadius: "50%",
        backgroundColor: "var(--primary)",
        boxShadow: "0 0 0 3px rgba(49,130,246,0.25)",
        flexShrink: 0,
      }}
    />
  );
}

function facilityText(detail: StationDetail): string {
  const items: string[] = [];
  if (detail.hasCarWash) items.push("세차장");
  if (detail.hasMaintenance) items.push("경정비");
  if (detail.hasConvenienceStore) items.push("편의점");
  return items.length > 0 ? items.join(" · ") : "정보 없음";
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div css={{ marginTop: 28 }}>
      <div css={{ fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 12 }}>{title}</div>
      {children}
    </div>
  );
}

function PriceRow({ label, price }: { label: string; price: number }) {
  return (
    <div
      css={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 0",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <span css={{ fontSize: 15, color: "var(--text-sub)" }}>{label}</span>
      <span css={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{formatPrice(price)}</span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div css={{ display: "flex", gap: 12, padding: "8px 0" }}>
      <span css={{ fontSize: 14, color: "var(--text-muted)", width: 64, flexShrink: 0 }}>{label}</span>
      <span css={{ fontSize: 14, color: "var(--text)", lineHeight: 1.5 }}>{value}</span>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      css={{
        fontSize: 11,
        fontWeight: 600,
        color: "var(--primary)",
        backgroundColor: "var(--primary-weak)",
        borderRadius: 4,
        padding: "2px 6px",
      }}
    >
      {children}
    </span>
  );
}
