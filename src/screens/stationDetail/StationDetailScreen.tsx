import { Loader } from "@toss/tds-mobile";

import { useStationDetail } from "../../hooks/useStationDetail";
import { DetailBody } from "./DetailBody";
import { Header } from "./Header";

interface StationDetailScreenProps {
  stationId: string;
  onBack: () => void;
}

/** 주유소 상세 화면: 로딩/에러/본문을 상태에 따라 보여줘요. */
export function StationDetailScreen({ stationId, onBack }: StationDetailScreenProps) {
  const { detail, loading, errorMessage } = useStationDetail(stationId);

  return (
    <div css={{ paddingBottom: 32 }}>
      <Header onBack={onBack} title={detail?.name ?? "주유소 정보"} stationId={detail != null ? stationId : null} />

      {loading && (
        <div css={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
          <Loader size="medium" />
        </div>
      )}

      {!loading && errorMessage != null && (
        <div css={{ padding: "64px 24px", textAlign: "center", color: "var(--text-muted)" }}>{errorMessage}</div>
      )}

      {!loading && detail != null && <DetailBody detail={detail} />}
    </div>
  );
}
