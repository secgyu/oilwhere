import { PriceDelta } from "../../components/PriceDelta";
import type { PriceTrend } from "../../api/opinet";
import { formatAvgPrice, formatDiff } from "../../lib/format";
import { formatDateLabel } from "./constants";
import { TrendChart } from "./TrendChart";

interface PriceCardProps {
  trend: PriceTrend;
  days: number;
  periodLabel: string;
}

/** 전국 평균가와 선택 기간 동안의 변동, 추이 차트를 보여줘요. */
export function PriceCard({ trend, days, periodLabel }: PriceCardProps) {
  const series = trend.series.slice(-days);
  const latest = series.length > 0 ? series[series.length - 1].price : 0;
  const diff = series.length >= 2 ? latest - series[0].price : 0;

  return (
    <div css={{ border: "1px solid var(--border)", borderRadius: 16, padding: "18px 16px" }}>
      <div css={{ fontSize: 13, color: "var(--text-muted)" }}>전국 평균 가격 · {periodLabel}</div>

      <div css={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
        <div css={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span css={{ fontSize: 28, fontWeight: 800, color: "var(--primary)" }}>{formatAvgPrice(latest)}</span>
          <span css={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>L당</span>
        </div>
        <div css={{ textAlign: "right" }}>
          <PriceDelta diff={diff} formatValue={formatDiff} />
          <div css={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>기간 변동</div>
        </div>
      </div>

      <TrendChart series={series.map((p) => p.price)} labels={series.map((p) => formatDateLabel(p.date))} />
    </div>
  );
}
