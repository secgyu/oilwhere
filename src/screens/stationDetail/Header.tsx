import { ChevronLeftIcon, StarFilledIcon, StarIcon } from "../../components/icons";
import { favoritesStore, useIsFavorite } from "../../lib/favorites";

/** 상세 화면 상단 고정 헤더. (뒤로가기 + 제목 + 즐겨찾기) */
export function Header({ onBack, title, stationId }: { onBack: () => void; title: string; stationId: string | null }) {
  return (
    <div
      css={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 52,
        padding: "0 12px",
        backgroundColor: "var(--surface)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="뒤로가기"
        css={{
          border: "none",
          background: "transparent",
          display: "flex",
          alignItems: "center",
          padding: 8,
          cursor: "pointer",
          color: "var(--text)",
        }}
      >
        <ChevronLeftIcon size={24} />
      </button>
      <span
        css={{
          flex: 1,
          minWidth: 0,
          fontSize: 17,
          fontWeight: 600,
          color: "var(--text)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </span>
      {stationId != null && <FavoriteButton stationId={stationId} />}
    </div>
  );
}

function FavoriteButton({ stationId }: { stationId: string }) {
  const favorited = useIsFavorite(stationId);
  return (
    <button
      type="button"
      onClick={() => favoritesStore.toggle(stationId)}
      aria-label={favorited ? "즐겨찾기 해제" : "즐겨찾기 추가"}
      css={{
        border: "none",
        background: "transparent",
        display: "flex",
        alignItems: "center",
        padding: 8,
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      {favorited ? (
        <StarFilledIcon size={24} color="var(--primary)" />
      ) : (
        <StarIcon size={24} color="var(--icon-faint)" />
      )}
    </button>
  );
}
