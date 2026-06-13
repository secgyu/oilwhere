import { BrandLogo } from "../components/BrandLogo";
import { StarFilledIcon } from "../components/icons";
import { brandName } from "../config/fuels";
import { useFavoriteStations, type FavoriteStation } from "../hooks/useFavoriteStations";
import { favoritesStore, useFavoriteIds } from "../lib/favorites";
import { formatPrice } from "../lib/format";
import { StateMessage } from "../ui/StateMessage";

interface FavoritesScreenProps {
  onSelectStation: (stationId: string) => void;
}

export function FavoritesScreen({ onSelectStation }: FavoritesScreenProps) {
  const favoriteIds = useFavoriteIds();
  const { stations, loading, errorMessage } = useFavoriteStations(favoriteIds);

  return (
    <div
      css={{
        minHeight: "100dvh",
        backgroundColor: "var(--bg)",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header
        css={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
          padding: "0 20px",
        }}
      >
        <span css={{ fontSize: 20, fontWeight: 700, color: "var(--text)" }}>즐겨찾기</span>
        {favoriteIds.length > 0 && (
          <span css={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>{favoriteIds.length}곳</span>
        )}
      </header>

      {favoriteIds.length === 0 ? (
        <EmptyState />
      ) : loading ? (
        <StateMessage padding="80px 24px">즐겨찾기를 불러오고 있어요…</StateMessage>
      ) : errorMessage != null ? (
        <StateMessage padding="80px 24px">{errorMessage}</StateMessage>
      ) : (
        <div css={{ padding: "0 20px" }}>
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
      css={{ display: "flex", gap: 12, padding: "16px 0", borderBottom: "1px solid var(--line)", cursor: "pointer" }}
    >
      <BrandLogo brandCode={station.brandCode} size={44} />

      <div css={{ flex: 1, minWidth: 0 }}>
        <div css={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            css={{
              fontSize: 16,
              fontWeight: 700,
              color: "var(--text)",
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
          css={{
            marginTop: 3,
            fontSize: 13,
            color: "var(--text-muted)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {station.address}
        </div>
        <div css={{ marginTop: 6, display: "flex", alignItems: "baseline", gap: 8 }}>
          {station.price > 0 ? (
            <>
              <span css={{ fontSize: 16, fontWeight: 800, color: "var(--positive)" }}>
                {formatPrice(station.price)}
              </span>
              {station.fuelLabel && <span css={{ fontSize: 13, color: "var(--text-muted)" }}>{station.fuelLabel}</span>}
            </>
          ) : (
            <span css={{ fontSize: 13, color: "var(--text-muted)" }}>가격 정보 없음</span>
          )}
        </div>
      </div>

      <div css={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between" }}>
        <button
          type="button"
          aria-label="즐겨찾기 해제"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          css={{ border: "none", background: "transparent", padding: 2, cursor: "pointer", display: "flex" }}
        >
          <StarFilledIcon size={22} color="var(--primary)" />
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
      css={{
        flexShrink: 0,
        fontSize: 11,
        fontWeight: 600,
        borderRadius: 4,
        padding: "2px 6px",
        whiteSpace: "nowrap",
        color: blue ? "var(--primary)" : "var(--text-sub)",
        backgroundColor: blue ? "var(--primary-weak)" : "var(--fill)",
      }}
    >
      {children}
    </span>
  );
}

function EmptyState() {
  return (
    <div
      css={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        padding: "100px 24px",
        textAlign: "center",
      }}
    >
      <span css={{ fontSize: 17, fontWeight: 700, color: "var(--text-strong)" }}>즐겨찾기한 곳이 없어요</span>
      <span css={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.5 }}>
        주유소 상세 화면에서 ☆ 버튼을 눌러
        <br />
        자주 가는 주유소를 즐겨찾기에 추가해보세요.
      </span>
    </div>
  );
}
