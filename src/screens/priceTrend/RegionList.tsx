import type { RegionPrice } from "../../api/opinet";
import { PriceDelta } from "../../components/PriceDelta";
import { formatAvgPrice, formatDiff } from "../../lib/format";

interface RegionListProps {
  regions: RegionPrice[];
  onSelect: (name: string) => void;
}

/** 지역별 평균가 목록. 행을 누르면 해당 지역 상세로 이동해요. */
export function RegionList({ regions, onSelect }: RegionListProps) {
  return (
    <div css={{ padding: "24px 20px 0" }}>
      <div css={{ fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>지역별 평균 가격</div>
      <div>
        {regions.map((region) => (
          <RegionRow key={region.name} region={region} onClick={() => onSelect(region.name)} />
        ))}
      </div>
    </div>
  );
}

function RegionRow({ region, onClick }: { region: RegionPrice; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      css={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        border: "none",
        background: "transparent",
        padding: "14px 0",
        borderBottom: "1px solid var(--line)",
        cursor: "pointer",
      }}
    >
      <span css={{ fontSize: 15, fontWeight: 600, color: "var(--text-strong)" }}>{region.name}</span>
      <div css={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span css={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{formatAvgPrice(region.price)}</span>
        <span css={{ minWidth: 56, textAlign: "right" }}>
          <PriceDelta diff={region.diff} formatValue={formatDiff} fontSize={13} />
        </span>
      </div>
    </button>
  );
}
