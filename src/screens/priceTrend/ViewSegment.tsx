export type PriceView = "compare" | "trend";

const ITEMS: { key: PriceView; label: string }[] = [
  { key: "compare", label: "비교" },
  { key: "trend", label: "추이" },
];

export function ViewSegment({ value, onChange }: { value: PriceView; onChange: (view: PriceView) => void }) {
  return (
    <div css={{ display: "flex", gap: 2, padding: 3, borderRadius: 10, backgroundColor: "var(--fill)" }}>
      {ITEMS.map((item) => {
        const selected = item.key === value;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            css={{
              border: "none",
              borderRadius: 8,
              padding: "7px 18px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              color: selected ? "var(--text)" : "var(--text-muted)",
              backgroundColor: selected ? "var(--surface)" : "transparent",
              boxShadow: selected ? "0 1px 3px rgba(0,0,0,0.12)" : "none",
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
