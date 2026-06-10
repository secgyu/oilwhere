import { brandColor, brandName } from "../config/fuels";
import { DropletIcon, StarFilledIcon } from "../components/icons";
import { useFavoriteStations, type FavoriteStation } from "../hooks/useFavoriteStations";
import { favoritesStore, useFavoriteIds } from "../lib/favorites";
import { formatPrice } from "../lib/format";

interface FavoritesScreenProps {
  onSelectStation: (stationId: string) => void;
}

export function FavoritesScreen({ onSelectStation }: FavoritesScreenProps) {
  const favoriteIds = useFavoriteIds();
  const { stations, loading, errorMessage } = useFavoriteStations(favoriteIds);

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#FFFFFF",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
          padding: "0 20px",
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: "#191F28" }}>즐겨찾기</span>
        {favoriteIds.length > 0 && (
          <span style={{ fontSize: 14, fontWeight: 600, color: "#8B95A1" }}>{favoriteIds.length}곳</span>
        )}
      </header>

      {favoriteIds.length === 0 ? (
        <EmptyState />
      ) : loading ? (
        <StateMessage>즐겨찾기를 불러오고 있어요…</StateMessage>
      ) : errorMessage != null ? (
        <StateMessage>{errorMessage}</StateMessage>
      ) : (
        <div style={{ padding: "0 20px" }}>
          {stations.map((station) => (
            <FavoriteCard
              key={station.id}
              station={station}
              onRemove={() => favoritesStore.remove(station.id)}
              onClick={() => onSelectStation(station.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface FavoriteCardProps {
  station: FavoriteStation;
  onRemove: () => void;
  onClick: () => void;
}

function FavoriteCard({ station, onRemove, onClick }: FavoriteCardProps) {
  return (
    <div
      onClick={onClick}
      role="button"
      style={{
        display: "flex",
        gap: 12,
        padding: "16px 0",
        borderBottom: "1px solid #F2F4F6",
        cursor: "pointer",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          flexShrink: 0,
          backgroundColor: brandColor(station.brandCode),
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <DropletIcon size={22} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#191F28",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {station.name}
          </span>
          {station.isSelf && <Tag tone="blue">셀프</Tag>}
        </div>
        <div
          style={{
            marginTop: 3,
            fontSize: 13,
            color: "#8B95A1",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {station.address}
        </div>
        <div style={{ marginTop: 6, display: "flex", alignItems: "baseline", gap: 8 }}>
          {station.price > 0 ? (
            <>
              <span style={{ fontSize: 16, fontWeight: 800, color: "#0DAA5A" }}>{formatPrice(station.price)}</span>
              {station.fuelLabel && <span style={{ fontSize: 13, color: "#8B95A1" }}>{station.fuelLabel}</span>}
            </>
          ) : (
            <span style={{ fontSize: 13, color: "#8B95A1" }}>가격 정보 없음</span>
          )}
        </div>
      </div>

      <div
        style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between" }}
      >
        <button
          type="button"
          aria-label="즐겨찾기 해제"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          style={{ border: "none", background: "transparent", padding: 2, cursor: "pointer", display: "flex" }}
        >
          <StarFilledIcon size={22} color="#3182F6" />
        </button>
        <Tag tone="gray">{brandName(station.brandCode)}</Tag>
      </div>
    </div>
  );
}

function Tag({ children, tone }: { children: React.ReactNode; tone: "blue" | "gray" }) {
  const blue = tone === "blue";
  return (
    <span
      style={{
        flexShrink: 0,
        fontSize: 11,
        fontWeight: 600,
        borderRadius: 4,
        padding: "2px 6px",
        whiteSpace: "nowrap",
        color: blue ? "#3182F6" : "#4E5968",
        backgroundColor: blue ? "#E8F3FF" : "#F2F4F6",
      }}
    >
      {children}
    </span>
  );
}

function StateMessage({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        padding: "80px 24px",
        textAlign: "center",
        color: "#8B95A1",
        fontSize: 15,
      }}
    >
      {children}
    </div>
  );
}

function EmptyState() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        padding: "100px 24px",
        textAlign: "center",
      }}
    >
      <span style={{ fontSize: 17, fontWeight: 700, color: "#333D4B" }}>즐겨찾기한 곳이 없어요</span>
      <span style={{ fontSize: 14, color: "#8B95A1", lineHeight: 1.5 }}>
        주유소 상세 화면에서 ☆ 버튼을 눌러
        <br />
        자주 가는 주유소를 즐겨찾기에 추가해보세요.
      </span>
    </div>
  );
}
