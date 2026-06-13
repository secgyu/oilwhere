import type { RegionPrice } from "../../api/opinet";
import { PriceDelta } from "../../components/PriceDelta";
import { formatAvgPrice, formatDiff } from "../../lib/format";

interface RegionDetailCardProps {
  region: RegionPrice;
  onShowNationwide: () => void;
}

/** 선택한 지역의 평균가와 전일 대비 변동을 보여줘요. (지역별 추이 그래프는 미제공) */
export function RegionDetailCard({ region, onShowNationwide }: RegionDetailCardProps) {
  return (
    <div css={{ border: "1px solid var(--border)", borderRadius: 16, padding: "18px 16px" }}>
      <div css={{ fontSize: 13, color: "var(--text-muted)" }}>{region.name} 평균 가격</div>

      <div css={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
        <div css={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span css={{ fontSize: 28, fontWeight: 800, color: "var(--primary)" }}>{formatAvgPrice(region.price)}</span>
          <span css={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>L당</span>
        </div>
        <div css={{ textAlign: "right" }}>
          <PriceDelta diff={region.diff} formatValue={formatDiff} />
          <div css={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>전일 대비</div>
        </div>
      </div>

      <div
        css={{
          marginTop: 16,
          padding: "12px 14px",
          backgroundColor: "var(--fill)",
          borderRadius: 12,
          fontSize: 12,
          lineHeight: 1.6,
          color: "var(--text-muted)",
        }}
      >
        지역별 일별 추이 그래프는 오피넷에서 제공하지 않아요.{" "}
        <button
          type="button"
          onClick={onShowNationwide}
          css={{
            border: "none",
            background: "transparent",
            padding: 0,
            color: "var(--primary)",
            fontWeight: 700,
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          전국 추이 보기
        </button>
      </div>
    </div>
  );
}
