import { HOME_FUELS, type FuelCode } from "../config/fuels";

interface FuelChipsProps {
  value: FuelCode;
  onChange: (fuel: FuelCode) => void;
  elevated?: boolean;
}

export function FuelChips({ value, onChange, elevated = false }: FuelChipsProps) {
  return (
    <div css={{ display: "flex", gap: 6 }}>
      {HOME_FUELS.map((type) => {
        const selected = type.code === value;
        return (
          <button
            key={type.code}
            type="button"
            onClick={() => onChange(type.code)}
            css={{
              flex: 1,
              minWidth: 0,
              border: selected ? "none" : "1px solid var(--border)",
              borderRadius: 22,
              padding: "11px 4px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              color: selected ? "var(--on-accent)" : "var(--text-sub)",
              backgroundColor: selected ? "var(--primary)" : "var(--surface)",
              boxShadow: elevated ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
            }}
          >
            {type.label}
          </button>
        );
      })}
    </div>
  );
}
