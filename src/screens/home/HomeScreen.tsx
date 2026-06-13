import { useEffect, useMemo, useState } from "react";

import type { SortKey } from "../../api/opinet";
import { AppHeader } from "../../components/AppHeader";
import { StationCard } from "../../components/StationCard";
import { StationMap } from "../../components/StationMap";
import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../../config/fuels";
import { useLocationSource } from "../../hooks/useLocationSource";
import { useStations } from "../../hooks/useStations";
import { carStore } from "../../lib/car";
import { isInKorea, type LatLng } from "../../lib/coords";
import { getUserLocation } from "../../lib/userLocation";
import { StateMessage } from "../../ui/StateMessage";
import { BottomSheet } from "./BottomSheet";
import { FuelChips } from "./FuelChips";

interface HomeScreenProps {
  onSelectStation: (stationId: string) => void;
}

const SEOUL_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

function fallbackCenter(): LatLng {
  const last = getUserLocation();
  return last != null && isInKorea(last) ? last : SEOUL_CENTER;
}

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
    if (searchCenter == null) location.requestGps();
    reload();
  };

  return (
    <div
      css={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
        backgroundColor: "var(--bg-map)",
      }}
    >
      <div css={{ position: "absolute", inset: 0 }}>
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

      <div css={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 50 }}>
        <AppHeader locationLabel={location.label} onRelocate={handleRelocate} onRefresh={handleRefresh} />
        <div css={{ padding: "4px 16px 12px" }}>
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
