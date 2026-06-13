import { useEffect, useMemo, useState } from "react";

import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../config/fuels";
import { useLocationSource } from "../hooks/useLocationSource";
import { useStations } from "../hooks/useStations";
import { carStore } from "../lib/car";
import { isInKorea, type LatLng } from "../lib/coords";
import { getUserLocation } from "../lib/userLocation";
import { StationCard } from "./StationCard";

interface NearbyCompareProps {
  onSelectStation: (stationId: string) => void;
}

/** GPS를 아직 못 받았을 때 검색 기준이 되는 기본 좌표 (서울 강남) */
const SEOUL_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

/** GPS 확인 전 시작 좌표: 직전에 저장된 위치가 있으면 그걸, 없으면 서울을 써요. */
function fallbackCenter(): LatLng {
  const last = getUserLocation();
  return last != null && isInKorea(last) ? last : SEOUL_CENTER;
}

/** 등록한 차량 유종이 비교 칩에 있으면 그 유종을, 아니면 기본 유종을 시작값으로 써요. */
function initialFuel(): FuelCode {
  const car = carStore.get();
  if (car != null && HOME_FUELS.some((type) => type.code === car.fuel)) return car.fuel;
  return DEFAULT_FUEL;
}

/** 내 주변 주유소를 유종별 가격순으로 비교하는 리스트 화면이에요. */
export function NearbyCompare({ onSelectStation }: NearbyCompareProps) {
  const [fuel, setFuel] = useState<FuelCode>(initialFuel);
  const location = useLocationSource();
  const [defaultCenter] = useState<LatLng>(fallbackCenter);
  const center = location.coords != null && isInKorea(location.coords) ? location.coords : defaultCenter;

  const { stations, loading, errorMessage, reload } = useStations({ location: center, fuel, sort: "price" });

  useEffect(() => {
    location.requestGps();
    // 최초 1회만 GPS 요청
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cheapestId = useMemo(
    () =>
      stations.reduce<{ id: string; price: number } | null>((min, s) => {
        if (min == null || s.price < min.price) return { id: s.id, price: s.price };
        return min;
      }, null)?.id,
    [stations],
  );

  return (
    <div>
      <FuelChips value={fuel} onChange={setFuel} />

      <div style={{ padding: "0 20px" }}>
        {stations.length > 0 ? (
          stations.map((station) => (
            <StationCard
              key={station.id}
              station={station}
              isCheapest={station.id === cheapestId}
              onClick={() => onSelectStation(station.id)}
            />
          ))
        ) : loading ? (
          <Message>주변 주유소를 찾고 있어요…</Message>
        ) : errorMessage != null ? (
          <Message actionLabel="다시 시도" onAction={reload}>
            {errorMessage}
          </Message>
        ) : (
          <Message>주변에 표시할 주유소가 없어요.</Message>
        )}
      </div>
    </div>
  );
}

function FuelChips({ value, onChange }: { value: FuelCode; onChange: (fuel: FuelCode) => void }) {
  return (
    <div style={{ display: "flex", gap: 6, padding: "8px 20px 12px" }}>
      {HOME_FUELS.map((type) => {
        const selected = type.code === value;
        return (
          <button
            key={type.code}
            type="button"
            onClick={() => onChange(type.code)}
            style={{
              flex: 1,
              minWidth: 0,
              border: selected ? "none" : "1px solid var(--border)",
              borderRadius: 22,
              padding: "10px 4px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              color: selected ? "var(--on-accent)" : "var(--text-sub)",
              backgroundColor: selected ? "var(--primary)" : "var(--surface)",
            }}
          >
            {type.label}
          </button>
        );
      })}
    </div>
  );
}

function Message({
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
