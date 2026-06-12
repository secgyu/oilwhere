import appLogo from "../assets/app-logo.png";
import { PinIcon, RefreshIcon } from "./icons";

interface AppHeaderProps {
  locationLabel: string;
  onRelocate: () => void;
  onRefresh: () => void;
}

export function AppHeader({ locationLabel, onRelocate, onRefresh }: AppHeaderProps) {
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
        backgroundColor: "var(--surface)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <img src={appLogo} alt="기름어디" width={30} height={30} style={{ borderRadius: 9, objectFit: "cover" }} />
        <span style={{ fontSize: 19, fontWeight: 800, color: "var(--primary)" }}>기름어디</span>
      </div>

      <button
        type="button"
        onClick={onRelocate}
        aria-label="현재 위치 다시 찾기"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: "6px 4px",
          maxWidth: 180,
        }}
      >
        <PinIcon size={16} color="var(--primary)" />
        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "var(--text)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {locationLabel}
        </span>
      </button>

      <button
        type="button"
        aria-label="새로고침"
        onClick={onRefresh}
        style={{
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: 4,
          color: "var(--text-sub)",
        }}
      >
        <RefreshIcon size={22} />
      </button>
    </header>
  );
}
