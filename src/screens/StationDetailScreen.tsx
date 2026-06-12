import { Loader } from "@toss/tds-mobile";
import { useState } from "react";

import { ChevronLeftIcon, StarFilledIcon, StarIcon } from "../components/icons";
import { StationMap } from "../components/StationMap";
import { brandName, FUEL_TYPES } from "../config/fuels";
import { useStationDetail } from "../hooks/useStationDetail";
import { distanceInMeters, type LatLng } from "../lib/coords";
import { callPhone, NAV_PROVIDERS, openNavigation } from "../lib/directions";
import { favoritesStore, useIsFavorite } from "../lib/favorites";
import { formatDistance, formatPrice } from "../lib/format";
import { useUserLocation } from "../lib/userLocation";
import type { Station, StationDetail } from "../types";

interface StationDetailScreenProps {
  stationId: string;
  onBack: () => void;
}

export function StationDetailScreen({ stationId, onBack }: StationDetailScreenProps) {
  const { detail, loading, errorMessage } = useStationDetail(stationId);

  return (
    <div style={{ paddingBottom: 32 }}>
      <Header onBack={onBack} title={detail?.name ?? "주유소 정보"} stationId={detail != null ? stationId : null} />

      {loading && (
        <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
          <Loader size="medium" />
        </div>
      )}

      {!loading && errorMessage != null && (
        <div style={{ padding: "64px 24px", textAlign: "center", color: "var(--text-muted)" }}>{errorMessage}</div>
      )}

      {!loading && detail != null && <DetailBody detail={detail} />}
    </div>
  );
}

function Header({ onBack, title, stationId }: { onBack: () => void; title: string; stationId: string | null }) {
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 52,
        padding: "0 12px",
        backgroundColor: "var(--surface)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="뒤로가기"
        style={{
          border: "none",
          background: "transparent",
          display: "flex",
          alignItems: "center",
          padding: 8,
          cursor: "pointer",
          color: "var(--text)",
        }}
      >
        <ChevronLeftIcon size={24} />
      </button>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: 17,
          fontWeight: 600,
          color: "var(--text)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </span>
      {stationId != null && <FavoriteButton stationId={stationId} />}
    </div>
  );
}

function FavoriteButton({ stationId }: { stationId: string }) {
  const favorited = useIsFavorite(stationId);
  return (
    <button
      type="button"
      onClick={() => favoritesStore.toggle(stationId)}
      aria-label={favorited ? "즐겨찾기 해제" : "즐겨찾기 추가"}
      style={{
        border: "none",
        background: "transparent",
        display: "flex",
        alignItems: "center",
        padding: 8,
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      {favorited ? (
        <StarFilledIcon size={24} color="var(--primary)" />
      ) : (
        <StarIcon size={24} color="var(--icon-faint)" />
      )}
    </button>
  );
}

function DetailBody({ detail }: { detail: StationDetail }) {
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

  return (
    <div>
      {detail.position != null && mapStation != null && (
        <StationMap
          center={detail.position}
          stations={[mapStation]}
          highlightId={detail.id}
          height={200}
          showCurrentLocation={false}
        />
      )}

      <div style={{ padding: "20px" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text)" }}>{detail.name}</div>
        <div style={{ marginTop: 6, display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 14, color: "var(--text-muted)" }}>{brandName(detail.brandCode)}</span>
          {detail.isSelf && <Tag>셀프</Tag>}
        </div>

        {distanceText != null && (
          <div
            style={{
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
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {FUEL_TYPES.filter((fuel) => detail.prices[fuel.code] > 0).map((fuel) => (
              <PriceRow key={fuel.code} label={fuel.label} price={detail.prices[fuel.code]} />
            ))}
            {FUEL_TYPES.every((fuel) => !(detail.prices[fuel.code] > 0)) && (
              <span style={{ fontSize: 14, color: "var(--text-muted)" }}>가격 정보가 없어요.</span>
            )}
          </div>
        </Section>

        <Section title="기본 정보">
          <InfoRow label="주소" value={detail.address} />
          {detail.tel && <InfoRow label="전화" value={detail.tel} />}
          <InfoRow label="편의시설" value={facilityText(detail)} />
        </Section>
      </div>

      {/* 고정 액션바에 가리지 않도록 여백 (안전영역 포함) */}
      <div style={{ height: "calc(96px + env(safe-area-inset-bottom))" }} />

      <ActionBar
        tel={detail.tel}
        canNavigate={detail.position != null}
        onCall={() => callPhone(detail.tel)}
        onDirections={() => setDirectionsOpen(true)}
      />

      {directionsOpen && detail.position != null && (
        <DirectionsSheet name={detail.name} position={detail.position} onClose={() => setDirectionsOpen(false)} />
      )}
    </div>
  );
}

function PinDot() {
  return (
    <span
      style={{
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

function ActionBar({
  tel,
  canNavigate,
  onCall,
  onDirections,
}: {
  tel: string;
  canNavigate: boolean;
  onCall: () => void;
  onDirections: () => void;
}) {
  const hasTel = tel.trim().length > 0;
  return (
    <div
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 20,
        display: "flex",
        gap: 8,
        padding: "12px 16px max(16px, calc(env(safe-area-inset-bottom) + 12px))",
        backgroundColor: "var(--surface)",
        borderTop: "1px solid var(--line)",
      }}
    >
      <button
        type="button"
        onClick={onCall}
        disabled={!hasTel}
        style={{
          flex: 1,
          border: "1px solid var(--border)",
          borderRadius: 12,
          backgroundColor: "var(--surface)",
          color: hasTel ? "var(--text-strong)" : "var(--icon-faint)",
          fontSize: 16,
          fontWeight: 700,
          padding: "14px 0",
          cursor: hasTel ? "pointer" : "default",
        }}
      >
        전화하기
      </button>
      <button
        type="button"
        onClick={onDirections}
        disabled={!canNavigate}
        style={{
          flex: 1.6,
          border: "none",
          borderRadius: 12,
          backgroundColor: canNavigate ? "var(--primary)" : "var(--icon-faint)",
          color: "var(--on-accent)",
          fontSize: 16,
          fontWeight: 700,
          padding: "14px 0",
          cursor: canNavigate ? "pointer" : "default",
        }}
      >
        길찾기
      </button>
    </div>
  );
}

function DirectionsSheet({ name, position, onClose }: { name: string; position: LatLng; onClose: () => void }) {
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, backgroundColor: "rgba(0,0,0,0.4)" }} />
      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 101,
          backgroundColor: "var(--surface)",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: "20px 16px calc(16px + env(safe-area-inset-bottom))",
        }}
      >
        <div style={{ fontSize: 17, fontWeight: 700, color: "var(--text)", marginBottom: 12, padding: "0 4px" }}>
          어떤 앱으로 길을 안내할까요?
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {NAV_PROVIDERS.map((provider) => (
            <button
              key={provider.id}
              type="button"
              onClick={() => {
                openNavigation(provider.id, name, position);
                onClose();
              }}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 12,
                backgroundColor: "var(--surface)",
                color: "var(--text)",
                fontSize: 16,
                fontWeight: 700,
                padding: "16px 0",
                cursor: "pointer",
              }}
            >
              {provider.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            style={{
              marginTop: 4,
              border: "none",
              borderRadius: 12,
              backgroundColor: "var(--fill)",
              color: "var(--text-sub)",
              fontSize: 16,
              fontWeight: 700,
              padding: "16px 0",
              cursor: "pointer",
            }}
          >
            취소
          </button>
        </div>
      </div>
    </>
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
    <div style={{ marginTop: 28 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 12 }}>{title}</div>
      {children}
    </div>
  );
}

function PriceRow({ label, price }: { label: string; price: number }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 0",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <span style={{ fontSize: 15, color: "var(--text-sub)" }}>{label}</span>
      <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{formatPrice(price)}</span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", gap: 12, padding: "8px 0" }}>
      <span style={{ fontSize: 14, color: "var(--text-muted)", width: 64, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.5 }}>{value}</span>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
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
