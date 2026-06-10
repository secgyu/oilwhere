import { Loader } from "@toss/tds-mobile";

import { ChevronLeftIcon, StarFilledIcon, StarIcon } from "../components/icons";
import { StationMap } from "../components/StationMap";
import { brandName, FUEL_TYPES } from "../config/fuels";
import { useStationDetail } from "../hooks/useStationDetail";
import { favoritesStore, useIsFavorite } from "../lib/favorites";
import { formatPrice } from "../lib/format";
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
        <div style={{ padding: "64px 24px", textAlign: "center", color: "#8B95A1" }}>{errorMessage}</div>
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
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #F2F4F6",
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
          color: "#191F28",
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
          color: "#191F28",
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
      {favorited ? <StarFilledIcon size={24} color="#3182F6" /> : <StarIcon size={24} color="#C4CCD4" />}
    </button>
  );
}

function DetailBody({ detail }: { detail: StationDetail }) {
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
        <StationMap center={detail.position} stations={[mapStation]} highlightId={detail.id} height={200} />
      )}

      <div style={{ padding: "20px" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#191F28" }}>{detail.name}</div>
        <div style={{ marginTop: 6, display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 14, color: "#8B95A1" }}>{brandName(detail.brandCode)}</span>
          {detail.isSelf && <Tag>셀프</Tag>}
        </div>

        <Section title="유종별 가격">
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {FUEL_TYPES.filter((fuel) => detail.prices[fuel.code] > 0).map((fuel) => (
              <PriceRow key={fuel.code} label={fuel.label} price={detail.prices[fuel.code]} />
            ))}
            {FUEL_TYPES.every((fuel) => !(detail.prices[fuel.code] > 0)) && (
              <span style={{ fontSize: 14, color: "#8B95A1" }}>가격 정보가 없어요.</span>
            )}
          </div>
        </Section>

        <Section title="기본 정보">
          <InfoRow label="주소" value={detail.address} />
          {detail.tel && <InfoRow label="전화" value={detail.tel} />}
          <InfoRow label="편의시설" value={facilityText(detail)} />
        </Section>
      </div>
    </div>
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
      <div style={{ fontSize: 15, fontWeight: 700, color: "#191F28", marginBottom: 12 }}>{title}</div>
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
        borderBottom: "1px solid #F2F4F6",
      }}
    >
      <span style={{ fontSize: 15, color: "#4E5968" }}>{label}</span>
      <span style={{ fontSize: 16, fontWeight: 700, color: "#191F28" }}>{formatPrice(price)}</span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", gap: 12, padding: "8px 0" }}>
      <span style={{ fontSize: 14, color: "#8B95A1", width: 64, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, color: "#191F28", lineHeight: 1.5 }}>{value}</span>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 600,
        color: "#3182F6",
        backgroundColor: "#E8F3FF",
        borderRadius: 4,
        padding: "2px 6px",
      }}
    >
      {children}
    </span>
  );
}
