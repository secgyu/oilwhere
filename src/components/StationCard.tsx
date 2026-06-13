import { brandName } from "../config/fuels";
import { favoritesStore, useIsFavorite } from "../lib/favorites";
import { openDirections } from "../lib/directions";
import { formatDistance } from "../lib/format";
import type { Station } from "../types";
import { BrandLogo } from "./BrandLogo";
import { StarFilledIcon, StarIcon } from "./icons";

interface StationCardProps {
  station: Station;
  isCheapest: boolean;
  onClick: () => void;
}

export function StationCard({ station, isCheapest, onClick }: StationCardProps) {
  const favorited = useIsFavorite(station.id);

  return (
    <div
      onClick={onClick}
      role="button"
      css={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "16px 4px",
        cursor: "pointer",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <BrandLogo brandCode={station.brandCode} size={40} />

      <div css={{ flex: 1, minWidth: 0 }}>
        <div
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
          {formatDistance(station.distance)} · {brandName(station.brandCode)}
          {station.isSelf ? " · 셀프" : ""}
        </div>
      </div>

      <button
        type="button"
        aria-label={favorited ? "즐겨찾기 해제" : "즐겨찾기 추가"}
        onClick={(event) => {
          event.stopPropagation();
          favoritesStore.toggle(station.id);
        }}
        css={{
          border: "none",
          background: "transparent",
          padding: 4,
          cursor: "pointer",
          display: "flex",
          alignSelf: "flex-start",
          flexShrink: 0,
        }}
      >
        {favorited ? (
          <StarFilledIcon size={22} color="var(--primary)" />
        ) : (
          <StarIcon size={22} color="var(--icon-faint)" />
        )}
      </button>

      <div css={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
        <div css={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <span
            css={{
              fontSize: 18,
              fontWeight: 800,
              color: isCheapest ? "var(--positive)" : "var(--text)",
            }}
          >
            {station.price.toLocaleString("ko-KR")}
          </span>
          <span css={{ fontSize: 13, fontWeight: 600, color: isCheapest ? "var(--positive)" : "var(--text-sub)" }}>
            원
          </span>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openDirections(station.name, station.position);
          }}
          css={{
            border: "none",
            borderRadius: 8,
            backgroundColor: "var(--primary)",
            color: "var(--on-accent)",
            fontSize: 13,
            fontWeight: 700,
            padding: "6px 14px",
            cursor: "pointer",
          }}
        >
          길찾기
        </button>
      </div>
    </div>
  );
}
