import { useCallback, useEffect, useState } from "react";

import { fetchPriceTrend, OpinetError, type PriceTrend } from "../api/opinet";
import type { FuelCode } from "../config/fuels";

interface UsePriceTrendResult {
  trend: PriceTrend | null;
  loading: boolean;
  errorMessage: string | null;
  reload: () => void;
}

/** 선택한 유종의 유가추이(최근 7일 + 지역별 평균)를 조회해요. */
export function usePriceTrend(prodcd: FuelCode): UsePriceTrendResult {
  const [trend, setTrend] = useState<PriceTrend | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMessage(null);

    fetchPriceTrend(prodcd)
      .then((result) => {
        if (!cancelled) setTrend(result);
      })
      .catch((error) => {
        if (cancelled) return;
        setTrend(null);
        setErrorMessage(error instanceof OpinetError ? error.message : "유가 정보를 불러오는 중 문제가 생겼어요.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [prodcd, reloadToken]);

  return { trend, loading, errorMessage, reload };
}
