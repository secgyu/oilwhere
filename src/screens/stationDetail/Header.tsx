import { StarFilledIcon, StarIcon } from "../../components/icons";
import { favoritesStore, useIsFavorite } from "../../lib/favorites";
import { BackHeader } from "../../ui/BackHeader";

export function Header({ onBack, title, stationId }: { onBack: () => void; title: string; stationId: string | null }) {
  return (
    <BackHeader
      title={title}
      onBack={onBack}
      right={stationId != null ? <FavoriteButton stationId={stationId} /> : undefined}
    />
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
