import { useMemo } from "react";

import { getMockStations } from "../api/mockStations";
import { StationCard } from "../components/StationCard";
import { DEFAULT_FUEL } from "../config/fuels";
import type { LatLng } from "../lib/coords";

interface FavoritesScreenProps {
  onSelectStation: (stationId: string) => void;
}

const MOCK_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

/** 목업: 즐겨찾기로 등록된 주유소 id 목록 */
const FAVORITE_IDS = ["mock-1", "mock-3", "mock-5"];

export function FavoritesScreen({ onSelectStation }: FavoritesScreenProps) {
  const favorites = useMemo(() => {
    const all = getMockStations(MOCK_CENTER, DEFAULT_FUEL, "price");
    return all.filter((station) => FAVORITE_IDS.includes(station.id));
  }, []);

  // getMockStations가 가격순으로 정렬하므로 첫 항목이 최저가예요.
  const cheapestId = favorites[0]?.id ?? null;

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#FFFFFF",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header style={{ display: "flex", alignItems: "center", height: 56, padding: "0 20px" }}>
        <span style={{ fontSize: 19, fontWeight: 700, color: "#191F28" }}>즐겨찾기</span>
      </header>

      {favorites.length === 0 ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            padding: "120px 24px",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: 17, fontWeight: 700, color: "#333D4B" }}>즐겨찾기한 주유소가 없어요</span>
          <span style={{ fontSize: 14, color: "#8B95A1" }}>자주 가는 주유소를 즐겨찾기에 추가해보세요.</span>
        </div>
      ) : (
        <div style={{ padding: "0 20px" }}>
          {favorites.map((station) => (
            <StationCard
              key={station.id}
              station={station}
              isCheapest={station.id === cheapestId}
              onClick={() => onSelectStation(station.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
