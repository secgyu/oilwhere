import type { ReactElement } from "react";

import { CarIcon, HomeIcon, MoreIcon, StarIcon, TrendIcon } from "./icons";

export type TabKey = "home" | "priceTrend" | "favorites" | "car" | "more";

interface TabItem {
  key: TabKey;
  label: string;
  Icon: (props: { size?: number; color?: string }) => ReactElement;
}

const TABS: TabItem[] = [
  { key: "home", label: "홈", Icon: HomeIcon },
  { key: "priceTrend", label: "유가추이", Icon: TrendIcon },
  { key: "favorites", label: "즐겨찾기", Icon: StarIcon },
  { key: "car", label: "내차", Icon: CarIcon },
  { key: "more", label: "더보기", Icon: MoreIcon },
];

const ACTIVE = "var(--primary)";
const INACTIVE = "var(--text-faint)";

interface BottomTabBarProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export function BottomTabBar({ active, onChange }: BottomTabBarProps) {
  return (
    <nav
      style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth: 480,
        display: "flex",
        backgroundColor: "var(--surface)",
        borderTop: "1px solid var(--line)",
        paddingBottom: "env(safe-area-inset-bottom)",
        zIndex: 100,
      }}
    >
      {TABS.map((tab) => {
        const selected = tab.key === active;
        const color = selected ? ACTIVE : INACTIVE;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            style={{
              flex: 1,
              border: "none",
              background: "transparent",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              padding: "8px 0 10px",
              cursor: "pointer",
            }}
          >
            <tab.Icon size={24} color={color} />
            <span style={{ fontSize: 11, fontWeight: 600, color }}>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
