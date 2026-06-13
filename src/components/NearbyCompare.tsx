import { useState } from "react";

import { type FuelCode } from "../config/fuels";
import { useNearbyStations } from "../hooks/useNearbyStations";
import { initialFuel } from "../lib/nearby";
import { StateMessage } from "../ui/StateMessage";
import { FuelChips } from "./FuelChips";
import { StationCard } from "./StationCard";

interface NearbyCompareProps {
  onSelectStation: (stationId: string) => void;
}

export function NearbyCompare({ onSelectStation }: NearbyCompareProps) {
  const [fuel, setFuel] = useState<FuelCode>(initialFuel);
  const { stations, loading, errorMessage, reload, cheapestId } = useNearbyStations({ fuel, sort: "price" });

  return (
    <div>
      <div css={{ padding: "8px 20px 12px" }}>
        <FuelChips value={fuel} onChange={setFuel} />
      </div>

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
