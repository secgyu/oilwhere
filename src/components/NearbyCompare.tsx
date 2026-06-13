import { useEffect, useMemo, useState } from "react";

import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../config/fuels";
import { useLocationSource } from "../hooks/useLocationSource";
import { useStations } from "../hooks/useStations";
import { carStore } from "../lib/car";
import { isInKorea, type LatLng } from "../lib/coords";
import { getUserLocation } from "../lib/userLocation";
import { StateMessage } from "../ui/StateMessage";
import { StationCard } from "./StationCard";

interface NearbyCompareProps {
  onSelectStation: (stationId: string) => void;
}

const SEOUL_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

function fallbackCenter(): LatLng {
  const last = getUserLocation();
  return last != null && isInKorea(last) ? last : SEOUL_CENTER;
}

function initialFuel(): FuelCode {
  const car = carStore.get();
  if (car != null && HOME_FUELS.some((type) => type.code === car.fuel)) return car.fuel;
  return DEFAULT_FUEL;
}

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

      <div css={{ padding: "0 20px" }}>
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
          <StateMessage padding="64px 24px">주변 주유소를 찾고 있어요…</StateMessage>
        ) : errorMessage != null ? (
          <StateMessage actionLabel="다시 시도" onAction={reload} padding="64px 24px">
            {errorMessage}
          </StateMessage>
        ) : (
          <StateMessage padding="64px 24px">주변에 표시할 주유소가 없어요.</StateMessage>
        )}
      </div>
    </div>
  );
}

function FuelChips({ value, onChange }: { value: FuelCode; onChange: (fuel: FuelCode) => void }) {
  return (
    <div css={{ display: "flex", gap: 6, padding: "8px 20px 12px" }}>
      {HOME_FUELS.map((type) => {
        const selected = type.code === value;
        return (
          <button
            key={type.code}
            type="button"
            onClick={() => onChange(type.code)}
            css={{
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
