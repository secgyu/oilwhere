import { useEffect, useMemo, useState } from "react";

import type { SortKey } from "../api/opinet";
import { AppHeader } from "../components/AppHeader";
import { StationCard } from "../components/StationCard";
import { StationMap } from "../components/StationMap";
import { ChevronDownIcon } from "../components/icons";
import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../config/fuels";
import { carStore } from "../lib/car";
import { isInKorea, type LatLng } from "../lib/coords";
import { useLocationSource } from "../hooks/useLocationSource";
import { prefetchStations, useStations } from "../hooks/useStations";

interface HomeScreenProps {
  onSelectStation: (stationId: string) => void;
}

/** GPS를 아직 못 받았을 때 지도/검색 기준이 되는 기본 좌표 (서울 강남) */
const DEFAULT_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

/** 하단 탭바 높이만큼 바텀시트를 띄워요. */
const TAB_BAR_OFFSET = "calc(58px + env(safe-area-inset-bottom))";

/** 등록한 차량 유종이 홈 칩에 있으면 그 유종을, 아니면 기본 유종을 시작값으로 써요. */
function initialFuel(): FuelCode {
  const car = carStore.get();
  if (car != null && HOME_FUELS.some((type) => type.code === car.fuel)) return car.fuel;
  return DEFAULT_FUEL;
}

export function HomeScreen({ onSelectStation }: HomeScreenProps) {
  const [fuel, setFuel] = useState<FuelCode>(initialFuel);
  const [sort, setSort] = useState<SortKey>("price");
  const [expanded, setExpanded] = useState(false);
  const [searchCenter, setSearchCenter] = useState<LatLng | null>(null);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const location = useLocationSource();
  const gpsCenter = location.coords != null && isInKorea(location.coords) ? location.coords : DEFAULT_CENTER;
  const queryCenter = searchCenter ?? gpsCenter;
  const { stations, loading, errorMessage, reload } = useStations({
    location: queryCenter,
    fuel,
    sort,
  });

  useEffect(() => {
    location.requestGps();
    // 최초 1회만 GPS 요청
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 검색 위치가 정해지면 홈 칩의 모든 유종을 미리 받아둬 칩 전환을 즉각적으로 만들어요.
  useEffect(() => {
    prefetchStations(
      queryCenter,
      HOME_FUELS.map((type) => type.code),
    );
    // 좌표 값이 바뀔 때만 프리페치 (객체 참조 변화는 무시)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryCenter.lat, queryCenter.lng]);

  const handleRelocate = () => {
    // 지도와 검색 기준을 내 위치로 되돌려요.
    setSearchCenter(null);
    setRecenterSignal((signal) => signal + 1);
    location.requestGps();
  };

  const cheapest = useMemo(
    () =>
      stations.reduce<{ id: string; price: number } | null>((min, s) => {
        if (min == null || s.price < min.price) return { id: s.id, price: s.price };
        return min;
      }, null),
    [stations],
  );

  const handleRefresh = () => {
    // 검색 위치(내 위치 또는 옮긴 지역)의 주유소 목록을 새로 불러와요.
    if (searchCenter == null) location.requestGps();
    reload();
  };

  return (
    <div
      style={{ position: "relative", width: "100%", height: "100dvh", overflow: "hidden", backgroundColor: "#E9EDF1" }}
    >
      <div style={{ position: "absolute", inset: 0 }}>
        <StationMap
          center={gpsCenter}
          userLocation={gpsCenter}
          stations={stations}
          cheapestId={cheapest?.id}
          height="100%"
          onSelectStation={onSelectStation}
          onSearchHere={setSearchCenter}
          searchButtonOffsetTop={124}
          recenterSignal={recenterSignal}
        />
      </div>

      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 50 }}>
        <AppHeader locationLabel={location.label} onRelocate={handleRelocate} onRefresh={handleRefresh} />
        <div style={{ padding: "4px 16px 12px" }}>
          <FuelChips value={fuel} onChange={setFuel} />
        </div>
      </div>

      <BottomSheet
        expanded={expanded}
        onToggle={() => setExpanded((prev) => !prev)}
        title={searchCenter != null ? "이 지역 주유소" : "내 주변 주유소"}
        sort={sort}
        onChangeSort={setSort}
      >
        {stations.length > 0 ? (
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
        ) : loading ? (
          <GuardMessage>주유소를 찾고 있어요…</GuardMessage>
        ) : errorMessage != null ? (
          <GuardMessage actionLabel="다시 시도" onAction={reload}>
            {errorMessage}
          </GuardMessage>
        ) : (
          <GuardMessage>주변에 표시할 주유소가 없어요.</GuardMessage>
        )}
      </BottomSheet>
    </div>
  );
}

interface BottomSheetProps {
  expanded: boolean;
  onToggle: () => void;
  title: string;
  sort: SortKey;
  onChangeSort: (sort: SortKey) => void;
  children: React.ReactNode;
}

function BottomSheet({ expanded, onToggle, title, sort, onChangeSort, children }: BottomSheetProps) {
  return (
    <section
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: TAB_BAR_OFFSET,
        zIndex: 60,
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        boxShadow: "0 -6px 24px rgba(0,0,0,0.12)",
        height: expanded ? "62dvh" : 300,
        transition: "height 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label={expanded ? "목록 접기" : "목록 펼치기"}
        style={{
          border: "none",
          background: "transparent",
          padding: "10px 0 4px",
          cursor: "pointer",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <span style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: "#D1D6DB", display: "block" }} />
      </button>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "4px 20px 8px",
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 700, color: "#191F28" }}>{title}</span>
        <SortToggle value={sort} onChange={onChangeSort} />
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 20px 16px" }}>{children}</div>
    </section>
  );
}

function FuelChips({ value, onChange }: { value: FuelCode; onChange: (fuel: FuelCode) => void }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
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
              border: selected ? "none" : "1px solid #E5E8EB",
              borderRadius: 22,
              padding: "11px 4px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              color: selected ? "#FFFFFF" : "#4E5968",
              backgroundColor: selected ? "#3182F6" : "#FFFFFF",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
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
        padding: "48px 24px",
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
