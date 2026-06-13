import { useMemo, useState } from "react";

import { NearbyCompare } from "../../components/NearbyCompare";
import { usePriceTrend } from "../../hooks/usePriceTrend";
import { Dropdown } from "../../ui/Dropdown";
import { StateMessage } from "../../ui/StateMessage";
import { ALL_REGION, PERIODS, type TrendFuel } from "./constants";
import { FuelTabs } from "./FuelTabs";
import { HelpPanel } from "./HelpPanel";
import { PriceCard } from "./PriceCard";
import { RegionDetailCard } from "./RegionDetailCard";
import { RegionList } from "./RegionList";
import { ViewSegment, type PriceView } from "./ViewSegment";

interface PriceTrendScreenProps {
  onSelectStation: (stationId: string) => void;
}

export function PriceTrendScreen({ onSelectStation }: PriceTrendScreenProps) {
  const [view, setView] = useState<PriceView>("compare");
  const [fuel, setFuel] = useState<TrendFuel>("B027");
  const [region, setRegion] = useState<string>(ALL_REGION);
  const [days, setDays] = useState<number>(7);
  const [helpOpen, setHelpOpen] = useState(false);
  const { trend, loading, errorMessage, reload } = usePriceTrend(fuel);

  const regionOptions = useMemo(
    () => [ALL_REGION, ...(trend?.regions.map((r) => r.name) ?? [])].map((name) => ({ value: name, label: name })),
    [trend],
  );
  const isNationwide = region === ALL_REGION;
  const selectedRegion = isNationwide ? null : (trend?.regions.find((r) => r.name === region) ?? null);
  const periodLabel = PERIODS.find((p) => p.days === days)?.label ?? "최근 7일";

  return (
    <div
      css={{
        minHeight: "100dvh",
        backgroundColor: "var(--bg)",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header
        css={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          height: 56,
          padding: "0 20px",
        }}
      >
        <ViewSegment value={view} onChange={setView} />
        {view === "trend" && (
          <button
            type="button"
            aria-label="도움말"
            onClick={() => setHelpOpen((prev) => !prev)}
            css={{
              flexShrink: 0,
              width: 26,
              height: 26,
              borderRadius: 13,
              border: "none",
              backgroundColor: helpOpen ? "var(--primary)" : "var(--fill)",
              color: helpOpen ? "var(--on-accent)" : "var(--text-muted)",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ?
          </button>
        )}
      </header>

      {view === "compare" ? (
        <NearbyCompare onSelectStation={onSelectStation} />
      ) : (
        <>
          {helpOpen && <HelpPanel />}

          <FuelTabs value={fuel} onChange={setFuel} />

          <div css={{ display: "flex", justifyContent: "space-between", padding: "16px 20px 8px" }}>
            <Dropdown value={region} options={regionOptions} onSelect={setRegion} />
            {isNationwide && (
              <Dropdown
                value={String(days)}
                options={PERIODS.map((p) => ({ value: String(p.days), label: p.label }))}
                onSelect={(value) => setDays(Number(value))}
                align="right"
              />
            )}
          </div>

          {trend != null && trend.series.length > 0 ? (
            isNationwide ? (
              <>
                <div css={{ padding: "8px 20px 0" }}>
                  <PriceCard trend={trend} days={days} periodLabel={periodLabel} />
                </div>
                <RegionList regions={trend.regions} onSelect={setRegion} />
                <div css={{ padding: "16px 20px", fontSize: 12, color: "var(--text-faint)" }}>
                  * 출처: 오피넷(한국석유공사). 지역별 변동은 전일 대비예요.
                </div>
              </>
            ) : selectedRegion != null ? (
              <div css={{ padding: "8px 20px 0" }}>
                <RegionDetailCard region={selectedRegion} onShowNationwide={() => setRegion(ALL_REGION)} />
              </div>
            ) : (
              <StateMessage actionLabel="전국 보기" onAction={() => setRegion(ALL_REGION)} padding="64px 24px">
                선택한 지역 정보를 찾을 수 없어요.
              </StateMessage>
            )
          ) : loading ? (
            <StateMessage padding="64px 24px">유가 정보를 불러오고 있어요…</StateMessage>
          ) : errorMessage != null ? (
            <StateMessage actionLabel="다시 시도" onAction={reload} padding="64px 24px">
              {errorMessage}
            </StateMessage>
          ) : (
            <StateMessage padding="64px 24px">표시할 유가 정보가 없어요.</StateMessage>
          )}
        </>
      )}
    </div>
  );
}
