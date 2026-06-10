import { useEffect, useMemo, useState } from "react";

import type { SortKey } from "../api/opinet";
import { AppHeader } from "../components/AppHeader";
import { RegionSheet } from "../components/RegionSheet";
import { StationCard } from "../components/StationCard";
import { StationMap } from "../components/StationMap";
import { ChevronDownIcon } from "../components/icons";
import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../config/fuels";
import type { Region } from "../config/regions";
import { useLocationSource } from "../hooks/useLocationSource";
import { useStations } from "../hooks/useStations";

interface HomeScreenProps {
  onSelectStation: (stationId: string) => void;
}

export function HomeScreen({ onSelectStation }: HomeScreenProps) {
  const [fuel, setFuel] = useState<FuelCode>(DEFAULT_FUEL);
  const [sort, setSort] = useState<SortKey>("price");
  const [regionId, setRegionId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const location = useLocationSource();
  const { stations, loading, errorMessage, reload } = useStations({
    location: location.coords,
    fuel,
    sort,
  });

  useEffect(() => {
    location.requestGps();
    // 최초 1회만 GPS 요청
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cheapest = useMemo(
    () =>
      stations.reduce<{ id: string; price: number } | null>((min, s) => {
        if (min == null || s.price < min.price) return { id: s.id, price: s.price };
        return min;
      }, null),
    [stations],
  );

  const handleSelectRegion = (region: Region) => {
    setRegionId(region.id);
    location.selectRegion(region);
  };

  const handleUseGps = () => {
    setRegionId(null);
    location.useGps();
  };

  const showLocationGuard = location.isUsingGps && (location.gpsStatus === "denied" || location.gpsStatus === "error");

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#FFFFFF" }}>
      <AppHeader locationLabel={location.label} onOpenRegion={() => setSheetOpen(true)} />

      <div style={{ padding: "4px 16px 12px" }}>
        <FuelChips value={fuel} onChange={setFuel} />
      </div>

      <StationMap
        center={location.coords ?? { lat: 37.5665, lng: 126.978 }}
        stations={stations}
        cheapestId={cheapest?.id}
        height={300}
        onSelectStation={onSelectStation}
      />

      <section
        style={{
          position: "relative",
          marginTop: -20,
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          boxShadow: "0 -4px 16px rgba(0,0,0,0.06)",
          padding: "20px 20px 100px",
          minHeight: 320,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 18, fontWeight: 700, color: "#191F28" }}>내 주변 주유소</span>
          <SortToggle value={sort} onChange={setSort} />
        </div>

        {showLocationGuard ? (
          <GuardMessage actionLabel="위치 권한 다시 요청" onAction={location.requestGps}>
            {location.gpsError ?? "위치 정보를 가져오지 못했어요."}
          </GuardMessage>
        ) : location.coords == null ? (
          <GuardMessage>현재 위치를 확인하고 있어요…</GuardMessage>
        ) : loading ? (
          <GuardMessage>주유소를 찾고 있어요…</GuardMessage>
        ) : errorMessage != null ? (
          <GuardMessage actionLabel="다시 시도" onAction={reload}>
            {errorMessage}
          </GuardMessage>
        ) : stations.length === 0 ? (
          <GuardMessage>주변에 표시할 주유소가 없어요.</GuardMessage>
        ) : (
          <div>
            {stations.map((station) => (
              <StationCard
                key={station.id}
                station={station}
                isCheapest={station.id === cheapest?.id}
                onClick={() => onSelectStation(station.id)}
              />
            ))}
          </div>
        )}
      </section>

      <RegionSheet
        open={sheetOpen}
        selectedId={regionId}
        onClose={() => setSheetOpen(false)}
        onSelectRegion={handleSelectRegion}
        onUseGps={handleUseGps}
      />
    </div>
  );
}

function FuelChips({ value, onChange }: { value: FuelCode; onChange: (fuel: FuelCode) => void }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {HOME_FUELS.map((type) => {
        const selected = type.code === value;
        return (
          <button
            key={type.code}
            type="button"
            onClick={() => onChange(type.code)}
            style={{
              flex: 1,
              border: selected ? "none" : "1px solid #E5E8EB",
              borderRadius: 22,
              padding: "11px 0",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              color: selected ? "#FFFFFF" : "#4E5968",
              backgroundColor: selected ? "#3182F6" : "#FFFFFF",
            }}
          >
            {type.label}
          </button>
        );
      })}
    </div>
  );
}

function SortToggle({ value, onChange }: { value: SortKey; onChange: (sort: SortKey) => void }) {
  const [open, setOpen] = useState(false);
  const label = value === "price" ? "가격순" : "거리순";

  return (
    <div style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          fontSize: 14,
          fontWeight: 600,
          color: "#4E5968",
          padding: 4,
        }}
      >
        {label}
        <ChevronDownIcon size={16} color="#8B95A1" />
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
          <div
            style={{
              position: "absolute",
              top: "100%",
              right: 0,
              zIndex: 11,
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              padding: 6,
              minWidth: 110,
            }}
          >
            {(["price", "distance"] as SortKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  border: "none",
                  background: key === value ? "#F2F4F6" : "transparent",
                  borderRadius: 8,
                  padding: "10px 12px",
                  fontSize: 14,
                  fontWeight: 600,
                  color: key === value ? "#3182F6" : "#333D4B",
                  cursor: "pointer",
                }}
              >
                {key === "price" ? "가격순" : "거리순"}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function GuardMessage({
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
        padding: "56px 24px",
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
