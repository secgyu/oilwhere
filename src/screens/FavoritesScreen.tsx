import { useMemo, useState } from "react";

import { brandColor } from "../config/fuels";
import { BoltIcon, DropletIcon, StarFilledIcon, StarIcon } from "../components/icons";
import { formatDistance, formatPrice } from "../lib/format";

interface FavoritesScreenProps {
  onSelectStation: (stationId: string) => void;
}

type PlaceType = "station" | "charger";

interface FavoriteItem {
  id: string;
  name: string;
  type: PlaceType;
  address: string;
  /** 주유소: 원/L, 충전소: 원/kWh */
  price: number;
  /** 현재 위치로부터의 거리(미터) */
  distance: number;
  /** 우측 하단 태그 (예: 휘발유, 급속) */
  tag: string;
  brandCode: string;
}

/** 즐겨찾기 목업 데이터 (오피넷 API 연동 전) */
const FAVORITES: FavoriteItem[] = [
  {
    id: "mock-1",
    name: "블루에너지 주유소",
    type: "station",
    address: "서울 강남구 테헤란로 123",
    price: 1589,
    distance: 400,
    tag: "휘발유",
    brandCode: "GSC",
  },
  {
    id: "mock-3",
    name: "스카이 주유소",
    type: "station",
    address: "서울 강남구 역삼로 456",
    price: 1598,
    distance: 700,
    tag: "휘발유",
    brandCode: "SKE",
  },
  {
    id: "mock-4",
    name: "하이웨이 주유소",
    type: "station",
    address: "서울 서초구 반포대로 789",
    price: 1605,
    distance: 1100,
    tag: "휘발유",
    brandCode: "HDO",
  },
  {
    id: "mock-5",
    name: "모두사랑 주유소",
    type: "station",
    address: "서울 서초구 반포대로 321",
    price: 1615,
    distance: 1300,
    tag: "휘발유",
    brandCode: "SOL",
  },
  {
    id: "ev-1",
    name: "테헤란로 전기차 충전소",
    type: "charger",
    address: "서울 강남구 테헤란로 123",
    price: 348,
    distance: 500,
    tag: "급속",
    brandCode: "EV",
  },
];

const FILTERS: { key: "all" | PlaceType; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "station", label: "주유소" },
  { key: "charger", label: "충전소" },
];

export function FavoritesScreen({ onSelectStation }: FavoritesScreenProps) {
  const [filter, setFilter] = useState<"all" | PlaceType>("all");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set(FAVORITES.map((item) => item.id)));

  const items = useMemo(
    () => (filter === "all" ? FAVORITES : FAVORITES.filter((item) => item.type === filter)),
    [filter],
  );

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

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
        <button
          type="button"
          style={{
            border: "none",
            background: "transparent",
            fontSize: 15,
            fontWeight: 600,
            color: "#8B95A1",
            cursor: "pointer",
            padding: 4,
          }}
        >
          편집
        </button>
      </header>

      <div style={{ display: "flex", gap: 8, padding: "4px 20px 12px" }}>
        {FILTERS.map((item) => {
          const selected = item.key === filter;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              style={{
                border: "none",
                borderRadius: 18,
                padding: "8px 16px",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                color: selected ? "#FFFFFF" : "#8B95A1",
                backgroundColor: selected ? "#3182F6" : "#F2F4F6",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <div style={{ padding: "0 20px" }}>
          {items.map((item) => (
            <FavoriteCard
              key={item.id}
              item={item}
              favorited={favoriteIds.has(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
              onClick={item.type === "station" ? () => onSelectStation(item.id) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface FavoriteCardProps {
  item: FavoriteItem;
  favorited: boolean;
  onToggleFavorite: () => void;
  onClick?: () => void;
}

function FavoriteCard({ item, favorited, onToggleFavorite, onClick }: FavoriteCardProps) {
  const isCharger = item.type === "charger";
  const iconBg = isCharger ? "#0DAA5A" : brandColor(item.brandCode);

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      style={{
        display: "flex",
        gap: 12,
        padding: "16px 0",
        borderBottom: "1px solid #F2F4F6",
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          flexShrink: 0,
          backgroundColor: iconBg,
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {isCharger ? <BoltIcon size={22} /> : <DropletIcon size={22} />}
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
            {item.name}
          </span>
          <TypeBadge type={item.type} />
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
          {item.address}
        </div>
        <div style={{ marginTop: 6, display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 800, color: "#0DAA5A" }}>{formatPrice(item.price)}</span>
          <span style={{ fontSize: 13, color: "#8B95A1" }}>{formatDistance(item.distance)}</span>
        </div>
      </div>

      <div
        style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between" }}
      >
        <button
          type="button"
          aria-label={favorited ? "즐겨찾기 해제" : "즐겨찾기 추가"}
          onClick={(event) => {
            event.stopPropagation();
            onToggleFavorite();
          }}
          style={{ border: "none", background: "transparent", padding: 2, cursor: "pointer", display: "flex" }}
        >
          {favorited ? <StarFilledIcon size={22} color="#3182F6" /> : <StarIcon size={22} color="#C4CCD4" />}
        </button>
        <Tag>{item.tag}</Tag>
      </div>
    </div>
  );
}

function TypeBadge({ type }: { type: PlaceType }) {
  const charger = type === "charger";
  return (
    <span
      style={{
        flexShrink: 0,
        fontSize: 11,
        fontWeight: 700,
        borderRadius: 4,
        padding: "2px 6px",
        color: charger ? "#0DAA5A" : "#4E5968",
        backgroundColor: charger ? "#E7F7EE" : "#F2F4F6",
      }}
    >
      {charger ? "충전소" : "주유소"}
    </span>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 600,
        color: "#4E5968",
        backgroundColor: "#F2F4F6",
        borderRadius: 6,
        padding: "3px 8px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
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
      <span style={{ fontSize: 14, color: "#8B95A1" }}>자주 가는 주유소·충전소를 즐겨찾기에 추가해보세요.</span>
    </div>
  );
}
