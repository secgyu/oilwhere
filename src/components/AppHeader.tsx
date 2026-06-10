import { BellIcon, ChevronDownIcon, DropletIcon, PinIcon } from "./icons";

interface AppHeaderProps {
  locationLabel: string;
  onOpenRegion: () => void;
}

export function AppHeader({ locationLabel, onOpenRegion }: AppHeaderProps) {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 56,
        padding: "0 16px",
        backgroundColor: "#FFFFFF",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            backgroundColor: "#3182F6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
          }}
        >
          <DropletIcon size={18} />
        </div>
        <span style={{ fontSize: 19, fontWeight: 800, color: "#3182F6" }}>기름어디</span>
      </div>

      <button
        type="button"
        onClick={onOpenRegion}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: "6px 4px",
          maxWidth: 180,
        }}
      >
        <PinIcon size={16} color="#3182F6" />
        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "#191F28",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {locationLabel}
        </span>
        <ChevronDownIcon size={16} color="#191F28" />
      </button>

      <button
        type="button"
        aria-label="알림"
        style={{
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: 4,
          color: "#4E5968",
        }}
      >
        <BellIcon size={22} />
      </button>
    </header>
  );
}
