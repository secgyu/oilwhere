import { useState } from "react";

import type { SortKey } from "../../api/opinet";
import { AppHeader } from "../../components/AppHeader";
import { FuelChips } from "../../components/FuelChips";
import { StationCard } from "../../components/StationCard";
import { StationMap } from "../../components/StationMap";
import { type FuelCode } from "../../config/fuels";
import { useNearbyStations } from "../../hooks/useNearbyStations";
import { type LatLng } from "../../lib/coords";
import { initialFuel } from "../../lib/nearby";
import { StateMessage } from "../../ui/StateMessage";
import { BottomSheet } from "./BottomSheet";

interface HomeScreenProps {
  onSelectStation: (stationId: string) => void;
}

const MAP_CENTER_OFFSET_Y = 130;

export function HomeScreen({ onSelectStation }: HomeScreenProps) {
  const [fuel, setFuel] = useState<FuelCode>(initialFuel);
  const [sort, setSort] = useState<SortKey>("price");
  const [searchCenter, setSearchCenter] = useState<LatLng | null>(null);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const { location, gpsCenter, stations, loading, errorMessage, reload, cheapestId } = useNearbyStations({
    fuel,
    sort,
    searchCenter,
  });

  const handleRelocate = () => {
    setSearchCenter(null);
    setRecenterSignal((signal) => signal + 1);
    location.requestGps();
  };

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
          cheapestId={cheapestId}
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
          <FuelChips value={fuel} onChange={setFuel} elevated />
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
                isCheapest={station.id === cheapestId}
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
