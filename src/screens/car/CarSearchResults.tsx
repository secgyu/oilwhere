import type { CarEfficiency } from "../../api/carEfficiency";

interface CarSearchResultsProps {
  results: CarEfficiency[];
  error: string | null;
  onPick: (car: CarEfficiency) => void;
}

export function CarSearchResults({ results, error, onPick }: CarSearchResultsProps) {
  if (results.length === 0) {
    return (
      <div css={{ padding: "28px 0", textAlign: "center", fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6 }}>
        {error ?? "검색 결과가 없어요."}
      </div>
    );
  }

  return (
    <div css={{ marginTop: 14 }}>
      {results.map((car) => (
        <button
          key={car.id}
          type="button"
          onClick={() => onPick(car)}
          css={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            width: "100%",
            textAlign: "left",
            border: "none",
            background: "transparent",
            padding: "14px 0",
            borderBottom: "1px solid var(--line)",
            cursor: "pointer",
          }}
        >
          <div css={{ minWidth: 0 }}>
            <div
              css={{
                fontSize: 15,
                fontWeight: 700,
                color: "var(--text)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {car.model}
            </div>
            <div css={{ marginTop: 2, fontSize: 12, color: "var(--text-muted)" }}>
              {[car.maker, car.fuelType].filter(Boolean).join(" · ") || "정보 없음"}
            </div>
          </div>
          <span css={{ flexShrink: 0, fontSize: 13, fontWeight: 700, color: "var(--primary)" }}>
            {car.combinedKmL != null ? `${car.combinedKmL}km/L` : "연비 정보 없음"}
          </span>
        </button>
      ))}
    </div>
  );
}
