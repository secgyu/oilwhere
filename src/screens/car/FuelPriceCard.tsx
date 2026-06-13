import { PriceDelta } from "../../components/PriceDelta";
import { Sparkline } from "../../components/Sparkline";
import { fuelLabel } from "../../config/fuels";
import { usePriceTrend } from "../../hooks/usePriceTrend";
import type { CarProfile } from "../../lib/car";
import { formatPrice } from "../../lib/format";
import { Card } from "../../ui/Card";

export function FuelPriceCard({ car }: { car: CarProfile }) {
  const { trend, loading, errorMessage } = usePriceTrend(car.fuel);
  const avg = trend?.avgPrice ?? 0;
  const eff = car.efficiencyKmL ?? null;
  const hasData = errorMessage == null && trend != null && trend.series.length > 0;

  return (
    <Card>
      <div css={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span css={{ fontSize: 14, fontWeight: 600, color: "var(--text-sub)" }}>내 차 유종 평균가</span>
        <span
          css={{
            fontSize: 12,
            fontWeight: 700,
            color: "var(--primary)",
            backgroundColor: "var(--primary-weak)",
            borderRadius: 6,
            padding: "3px 8px",
          }}
        >
          {fuelLabel(car.fuel)}
        </span>
      </div>

      {loading ? (
        <Notice>불러오는 중…</Notice>
      ) : !hasData ? (
        <Notice>평균가 정보를 불러오지 못했어요.</Notice>
      ) : (
        <>
          <div css={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 10 }}>
            <div css={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span css={{ fontSize: 26, fontWeight: 800, color: "var(--text)" }}>{formatPrice(avg)}</span>
              <span css={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>/ L</span>
            </div>
            <div css={{ textAlign: "right" }}>
              <PriceDelta diff={trend.weeklyDiff} />
              <div css={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>7일 전 대비</div>
            </div>
          </div>
          <div css={{ marginTop: 12 }}>
            <Sparkline series={trend.series.map((point) => point.price)} />
          </div>
          <div css={{ marginTop: 8, fontSize: 12, color: "var(--text-faint)" }}>전국 평균 · 최근 7일 · 출처 오피넷</div>

          {eff != null && avg > 0 && <CostEstimate efficiencyKmL={eff} pricePerL={avg} />}
          {eff == null && (
            <div css={{ marginTop: 14, fontSize: 12, color: "var(--text-faint)", lineHeight: 1.5 }}>
              차량을 검색해서 등록하면 공인연비로 주행 비용을 계산해드려요.
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div css={{ padding: "20px 0", fontSize: 14, color: "var(--text-muted)", textAlign: "center" }}>{children}</div>
  );
}

function CostEstimate({ efficiencyKmL, pricePerL }: { efficiencyKmL: number; pricePerL: number }) {
  const per100km = Math.round((100 / efficiencyKmL) * pricePerL);
  const per10kWon = Math.round((10000 / pricePerL) * efficiencyKmL);

  return (
    <div css={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
      <div css={{ fontSize: 13, fontWeight: 700, color: "var(--text-strong)", marginBottom: 10 }}>
        복합연비 {efficiencyKmL}km/L 기준 예상 비용
      </div>
      <div css={{ display: "flex", gap: 10 }}>
        <StatBox label="100km 주행 비용" value={`${per100km.toLocaleString("ko-KR")}원`} />
        <StatBox label="1만원 주행 거리" value={`${per10kWon.toLocaleString("ko-KR")}km`} />
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div css={{ flex: 1, backgroundColor: "var(--fill)", borderRadius: 12, padding: "12px 14px" }}>
      <div css={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</div>
      <div css={{ marginTop: 4, fontSize: 18, fontWeight: 800, color: "var(--text)" }}>{value}</div>
    </div>
  );
}
