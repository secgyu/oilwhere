import { brandColor, brandName } from "../config/fuels";
import { favoritesStore, useIsFavorite } from "../lib/favorites";
import { openDirections } from "../lib/directions";
import { formatDistance } from "../lib/format";
import type { Station } from "../types";
import { DropletIcon, StarFilledIcon, StarIcon } from "./icons";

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
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "16px 4px",
        cursor: "pointer",
        borderBottom: "1px solid #F2F4F6",
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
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
        <div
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
        style={{
          border: "none",
          background: "transparent",
          padding: 4,
          cursor: "pointer",
          display: "flex",
          alignSelf: "flex-start",
          flexShrink: 0,
        }}
      >
        {favorited ? <StarFilledIcon size={22} color="#3182F6" /> : <StarIcon size={22} color="#C4CCD4" />}
      </button>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: isCheapest ? "#0DAA5A" : "#191F28",
            }}
          >
            {station.price.toLocaleString("ko-KR")}
          </span>
          <span style={{ fontSize: 13, fontWeight: 600, color: isCheapest ? "#0DAA5A" : "#4E5968" }}>원</span>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openDirections(station.name, station.position);
          }}
          style={{
            border: "none",
            borderRadius: 8,
            backgroundColor: "#3182F6",
            color: "#FFFFFF",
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
