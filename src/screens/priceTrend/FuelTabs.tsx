import { FUEL_TABS, type TrendFuel } from "./constants";

export function FuelTabs({ value, onChange }: { value: TrendFuel; onChange: (fuel: TrendFuel) => void }) {
  return (
    <div css={{ display: "flex", borderBottom: "1px solid var(--line)" }}>
      {FUEL_TABS.map((tab) => {
        const selected = tab.code === value;
        return (
          <button
            key={tab.code}
            type="button"
            onClick={() => onChange(tab.code)}
            css={{
              flex: 1,
              position: "relative",
              border: "none",
              background: "transparent",
              padding: "14px 0",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              color: selected ? "var(--primary)" : "var(--text-muted)",
            }}
          >
            {tab.label}
            {selected && (
              <span
                css={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: -1,
                  height: 2,
                  backgroundColor: "var(--primary)",
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
