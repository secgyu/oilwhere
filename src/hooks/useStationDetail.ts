import { useEffect, useState } from "react";

import { fetchStationDetail, OpinetError } from "../api/opinet";
import type { StationDetail } from "../types";

interface UseStationDetailResult {
  detail: StationDetail | null;
  loading: boolean;
  errorMessage: string | null;
}

/** 주유소 상세 정보를 조회해요. */
export function useStationDetail(stationId: string): UseStationDetailResult {
  const [detail, setDetail] = useState<StationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMessage(null);

    fetchStationDetail(stationId)
      .then((result) => {
        if (!cancelled) setDetail(result);
      })
      .catch((error) => {
        if (cancelled) return;
        setDetail(null);
        setErrorMessage(error instanceof OpinetError ? error.message : "주유소 정보를 불러오지 못했어요.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [stationId]);

  return { detail, loading, errorMessage };
}
