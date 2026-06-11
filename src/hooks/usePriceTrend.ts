import { useCallback, useEffect, useRef, useState } from "react";

import { fetchPriceTrend, OpinetError, type PriceTrend } from "../api/opinet";
import type { FuelCode } from "../config/fuels";

interface UsePriceTrendResult {
  trend: PriceTrend | null;
  loading: boolean;
  errorMessage: string | null;
  reload: () => void;
}

const CACHE_TTL = 10 * 60 * 1000;
const cache = new Map<FuelCode, { data: PriceTrend; ts: number }>();
const inflight = new Map<FuelCode, Promise<PriceTrend>>();

async function loadTrend(prodcd: FuelCode, force = false): Promise<PriceTrend> {
  if (!force) {
    const cached = cache.get(prodcd);
    if (cached != null && Date.now() - cached.ts < CACHE_TTL) return cached.data;
    const pending = inflight.get(prodcd);
    if (pending != null) return pending;
  }

  const request = fetchPriceTrend(prodcd)
    .then((data) => {
      cache.set(prodcd, { data, ts: Date.now() });
      inflight.delete(prodcd);
      return data;
    })
    .catch((error) => {
      inflight.delete(prodcd);
      throw error;
    });

  inflight.set(prodcd, request);
  return request;
}

/** 선택한 유종의 유가추이(최근 7일 + 지역별 평균)를 조회해요. */
export function usePriceTrend(prodcd: FuelCode): UsePriceTrendResult {
  const [trend, setTrend] = useState<PriceTrend | null>(() => cache.get(prodcd)?.data ?? null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const prevToken = useRef(reloadToken);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  useEffect(() => {
    const forced = reloadToken !== prevToken.current;
    prevToken.current = reloadToken;

    const cached = cache.get(prodcd);
    let cancelled = false;

    // 캐시가 있으면 먼저 그려주고(로딩 화면 방지), 필요하면 뒤에서 갱신해요.
    if (cached != null) {
      setTrend(cached.data);
      setErrorMessage(null);
    } else {
      setTrend(null);
    }

    const fresh = cached != null && Date.now() - cached.ts < CACHE_TTL;
    if (fresh && !forced) {
      setLoading(false);
      return;
    }

    setLoading(true);
    if (cached == null) setErrorMessage(null);

    loadTrend(prodcd, forced)
      .then((result) => {
        if (!cancelled) {
          setTrend(result);
          setErrorMessage(null);
        }
      })
      .catch((error) => {
        if (cancelled) return;
        // 갱신 실패 시 보여줄 캐시가 있으면 유지하고, 없을 때만 에러를 띄워요.
        if (cache.get(prodcd) == null) {
          setTrend(null);
          setErrorMessage(error instanceof OpinetError ? error.message : "유가 정보를 불러오는 중 문제가 생겼어요.");
        }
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
