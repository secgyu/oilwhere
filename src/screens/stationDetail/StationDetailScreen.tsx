import { Loader } from "@toss/tds-mobile";

import { useStationDetail } from "../../hooks/useStationDetail";
import { DetailBody } from "./DetailBody";
import { Header } from "./Header";

interface StationDetailScreenProps {
  stationId: string;
  onBack: () => void;
}

export function StationDetailScreen({ stationId, onBack }: StationDetailScreenProps) {
  const { detail, loading, errorMessage } = useStationDetail(stationId);

  return (
    <div
      css={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
        backgroundColor: "var(--bg-map)",
      }}
    >
      <div css={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 50 }}>
        <Header onBack={onBack} title={detail?.name ?? "주유소 정보"} stationId={detail != null ? stationId : null} />
      </div>

      {loading && (
        <div css={{ display: "flex", justifyContent: "center", padding: "120px 0" }}>
          <Loader size="medium" />
        </div>
      )}

      {!loading && errorMessage != null && (
        <div css={{ padding: "120px 24px 0", textAlign: "center", color: "var(--text-muted)" }}>{errorMessage}</div>
      )}

      {!loading && detail != null && <DetailBody detail={detail} />}
    </div>
  );
}
