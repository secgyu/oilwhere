import { useEffect, useMemo, useRef, useState } from "react";

import type { SortKey } from "../api/opinet";
import { AppHeader } from "../components/AppHeader";
import { StationCard } from "../components/StationCard";
import { StationMap } from "../components/StationMap";
import { ChevronDownIcon } from "../components/icons";
import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../config/fuels";
import { carStore } from "../lib/car";
import { isInKorea, type LatLng } from "../lib/coords";
import { getUserLocation } from "../lib/userLocation";
import { useLocationSource } from "../hooks/useLocationSource";
import { useStations } from "../hooks/useStations";

interface HomeScreenProps {
  onSelectStation: (stationId: string) => void;
}

/** GPS를 아직 못 받았을 때 지도/검색 기준이 되는 기본 좌표 (서울 강남) */
const SEOUL_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

/** GPS 확인 전 시작 좌표: 직전에 저장된 위치가 있으면 그걸, 없으면 서울을 써요. (리로드 시 서울로 튐 방지) */
function fallbackCenter(): LatLng {
  const last = getUserLocation();
  return last != null && isInKorea(last) ? last : SEOUL_CENTER;
}

/** 하단 탭바 높이만큼 바텀시트를 띄워요. */
const TAB_BAR_OFFSET = "calc(58px + env(safe-area-inset-bottom))";

/**
 * 초기 진입 시 하단 시트(중간 높이 ~320px)와 상단 헤더/칩(~120px)이 지도를 가려서,
 * 현위치를 화면 전체 중앙이 아닌 "보이는 영역" 중앙에 두기 위한 세로 보정값(px).
 * (시트 320 + 탭바 58 - 상단 120) / 2 ≈ 130
 */
const MAP_CENTER_OFFSET_Y = 130;

/** 등록한 차량 유종이 홈 칩에 있으면 그 유종을, 아니면 기본 유종을 시작값으로 써요. */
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
  title: string;
  sort: SortKey;
  onChangeSort: (sort: SortKey) => void;
  children: React.ReactNode;
}

/** 드래그로 시트를 올렸다(전체) / 중간 / 내렸다(지도만) 3단계로 붙여요. */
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
            <SortToggle value={sort} onChange={onChangeSort} />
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
          color: "var(--text-sub)",
          padding: 4,
        }}
      >
        {label}
        <ChevronDownIcon size={16} color="var(--text-muted)" />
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
              backgroundColor: "var(--surface)",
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
                  background: key === value ? "var(--fill)" : "transparent",
                  borderRadius: 8,
                  padding: "10px 12px",
                  fontSize: 14,
                  fontWeight: 600,
                  color: key === value ? "var(--primary)" : "var(--text-strong)",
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
