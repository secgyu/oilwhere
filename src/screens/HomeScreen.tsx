import { useEffect, useMemo, useRef, useState } from "react";

import type { SortKey } from "../api/opinet";
import { AppHeader } from "../components/AppHeader";
import { StationCard } from "../components/StationCard";
import { StationMap } from "../components/StationMap";
import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../config/fuels";
import { carStore } from "../lib/car";
import { isInKorea, type LatLng } from "../lib/coords";
import { getUserLocation } from "../lib/userLocation";
import { useLocationSource } from "../hooks/useLocationSource";
import { useStations } from "../hooks/useStations";
import { Dropdown } from "../ui/Dropdown";
import { StateMessage } from "../ui/StateMessage";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "price", label: "가격순" },
  { value: "distance", label: "거리순" },
];

interface HomeScreenProps {
  onSelectStation: (stationId: string) => void;
}

const SEOUL_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

function fallbackCenter(): LatLng {
  const last = getUserLocation();
  return last != null && isInKorea(last) ? last : SEOUL_CENTER;
}

const TAB_BAR_OFFSET = "calc(58px + env(safe-area-inset-bottom))";
const MAP_CENTER_OFFSET_Y = 130;

function initialFuel(): FuelCode {
  const car = carStore.get();
  if (car != null && HOME_FUELS.some((type) => type.code === car.fuel)) return car.fuel;
  return DEFAULT_FUEL;
}

export function HomeScreen({ onSelectStation }: HomeScreenProps) {
  const [fuel, setFuel] = useState<FuelCode>(initialFuel);
  const [sort, setSort] = useState<SortKey>("price");
  const [searchCenter, setSearchCenter] = useState<LatLng | null>(null);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const location = useLocationSource();
  const [defaultCenter] = useState<LatLng>(fallbackCenter);
  const gpsCenter = location.coords != null && isInKorea(location.coords) ? location.coords : defaultCenter;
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

  const handleRelocate = () => {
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
      style={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
        backgroundColor: "var(--bg-map)",
      }}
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
          fitMinZoom={15}
          centerOffsetY={MAP_CENTER_OFFSET_Y}
        />
      </div>

      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 50 }}>
        <AppHeader locationLabel={location.label} onRelocate={handleRelocate} onRefresh={handleRefresh} />
        <div style={{ padding: "4px 16px 12px" }}>
          <FuelChips value={fuel} onChange={setFuel} />
        </div>
      </div>

      <BottomSheet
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
          <StateMessage>주유소를 찾고 있어요…</StateMessage>
        ) : errorMessage != null ? (
          <StateMessage actionLabel="다시 시도" onAction={reload}>
            {errorMessage}
          </StateMessage>
        ) : (
          <StateMessage>주변에 표시할 주유소가 없어요.</StateMessage>
        )}
      </BottomSheet>
    </div>
  );
}

interface BottomSheetProps {
  title: string;
  sort: SortKey;
  onChangeSort: (sort: SortKey) => void;
  children: React.ReactNode;
}

function useSnapPoints() {
  return useMemo(() => {
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    return {
      collapsed: 72, // 손잡이 + 제목만 살짝 보이고 지도가 거의 다 보여요.
      mid: 320,
      full: Math.round(vh * 0.72),
    };
  }, []);
}

function BottomSheet({ title, sort, onChangeSort, children }: BottomSheetProps) {
  const snap = useSnapPoints();
  const [height, setHeight] = useState(snap.mid);
  const [dragging, setDragging] = useState(false);
  const heightRef = useRef(snap.mid);
  const dragRef = useRef<{ startY: number; startHeight: number; moved: number } | null>(null);

  const applyHeight = (next: number) => {
    const clamped = Math.max(snap.collapsed, Math.min(snap.full, next));
    heightRef.current = clamped;
    setHeight(clamped);
  };

  const snapToNearest = () => {
    const points = [snap.collapsed, snap.mid, snap.full];
    const nearest = points.reduce((best, point) =>
      Math.abs(point - heightRef.current) < Math.abs(best - heightRef.current) ? point : best,
    );
    applyHeight(nearest);
  };

  const cycleSnap = () => {
    const order = [snap.mid, snap.full, snap.collapsed];
    const idx = order.findIndex((point) => Math.abs(point - heightRef.current) < 8);
    applyHeight(order[(idx + 1) % order.length] ?? snap.mid);
  };

  const handlePointerDown = (event: React.PointerEvent) => {
    dragRef.current = { startY: event.clientY, startHeight: heightRef.current, moved: 0 };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (dragRef.current == null) return;
    const delta = dragRef.current.startY - event.clientY; // 위로 끌면 양수
    dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(delta));
    applyHeight(dragRef.current.startHeight + delta);
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    if (dragRef.current == null) return;
    const tapped = dragRef.current.moved < 6;
    dragRef.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
    if (tapped) cycleSnap();
    else snapToNearest();
  };

  return (
    <section
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: TAB_BAR_OFFSET,
        zIndex: 60,
        backgroundColor: "var(--surface)",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        boxShadow: "0 -6px 24px rgba(0,0,0,0.12)",
        height,
        transition: dragging ? "none" : "height 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
        display: "flex",
        flexDirection: "column",
        touchAction: "none",
      }}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ cursor: "grab", flexShrink: 0, touchAction: "none" }}
      >
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 4px" }}>
          <span
            style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: "var(--switch-off)", display: "block" }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "4px 20px 8px",
          }}
        >
          <span style={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>{title}</span>
          <span onPointerDown={(event) => event.stopPropagation()}>
            <Dropdown
              value={sort}
              options={SORT_OPTIONS}
              onSelect={onChangeSort}
              variant="plain"
              align="right"
              minWidth={110}
            />
          </span>
        </div>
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
              border: selected ? "none" : "1px solid var(--border)",
              borderRadius: 22,
              padding: "11px 4px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              color: selected ? "var(--on-accent)" : "var(--text-sub)",
              backgroundColor: selected ? "var(--primary)" : "var(--surface)",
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
