import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { fetchNearbyStations, OpinetError, type SortKey } from "../api/opinet";
import type { FuelCode } from "../config/fuels";
import type { LatLng } from "../lib/coords";
import type { Station } from "../types";

interface UseStationsResult {
  stations: Station[];
  loading: boolean;
  errorMessage: string | null;
  reload: () => void;
}

/** 같은 위치·유종 조회 결과를 잠시 재사용해 칩 전환을 빠르게 해요. */
const CACHE_TTL = 3 * 60 * 1000;
const cache = new Map<string, { data: Station[]; ts: number }>();
const inflight = new Map<string, Promise<Station[]>>();

/** 좌표는 소수 3자리(약 110m)로 묶어 미세한 GPS 흔들림은 같은 키로 취급해요. */
function cacheKey(location: LatLng, fuel: FuelCode): string {
  return `${location.lat.toFixed(3)},${location.lng.toFixed(3)}|${fuel}`;
}

/** 캐시/진행 중 요청을 활용해 주변 주유소를 불러와요. */
async function loadStations(location: LatLng, fuel: FuelCode, force = false): Promise<Station[]> {
  const key = cacheKey(location, fuel);

  if (!force) {
    const cached = cache.get(key);
    if (cached != null && Date.now() - cached.ts < CACHE_TTL) return cached.data;
    const pending = inflight.get(key);
    if (pending != null) return pending;
  }

  const request = fetchNearbyStations({ location, fuel })
    .then((data) => {
      cache.set(key, { data, ts: Date.now() });
      inflight.delete(key);
      return data;
    })
    .catch((error) => {
      inflight.delete(key);
      throw error;
    });

  inflight.set(key, request);
  return request;
}

/** 현재 위치의 여러 유종을 백그라운드로 미리 받아둬요. (실패는 조용히 무시) */
export function prefetchStations(location: LatLng, fuels: FuelCode[]): void {
  for (const fuel of fuels) {
    void loadStations(location, fuel).catch(() => undefined);
  }
}

/** 위치/유종/정렬 기준에 맞춰 주변 주유소 목록을 조회해요. */
export function useStations(params: { location: LatLng | null; fuel: FuelCode; sort: SortKey }): UseStationsResult {
  const { location, fuel, sort } = params;
  const [raw, setRaw] = useState<Station[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const prevToken = useRef(reloadToken);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  useEffect(() => {
    if (location == null) return;

    const forced = reloadToken !== prevToken.current;
    prevToken.current = reloadToken;

    const key = cacheKey(location, fuel);
    const cached = cache.get(key);
    let cancelled = false;

    // 캐시가 있으면 먼저 즉시 그려주고(빈 화면/스피너 방지), 필요하면 뒤에서 갱신해요.
    if (cached != null) {
      setRaw(cached.data);
      setErrorMessage(null);
    } else {
      setRaw([]);
    }

    const fresh = cached != null && Date.now() - cached.ts < CACHE_TTL;
    if (fresh && !forced) {
      setLoading(false);
      return;
    }

    setLoading(true);
    if (cached == null) setErrorMessage(null);

    loadStations(location, fuel, forced)
      .then((result) => {
        if (!cancelled) {
          setRaw(result);
          setErrorMessage(null);
        }
      })
      .catch((error) => {
        if (cancelled) return;
        // 갱신 실패 시 보여줄 캐시가 있으면 그대로 두고, 없을 때만 에러를 띄워요.
        if (cache.get(key) == null) {
          setRaw([]);
          setErrorMessage(error instanceof OpinetError ? error.message : "주유소 정보를 불러오는 중 문제가 생겼어요.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [location, fuel, reloadToken]);

  // 정렬은 받아온 데이터로 클라이언트에서 처리해 네트워크 재요청을 없애요.
  const stations = useMemo(() => {
    const sorted = [...raw];
    sorted.sort((a, b) => (sort === "price" ? a.price - b.price : a.distance - b.distance));
    return sorted;
  }, [raw, sort]);

  return { stations, loading, errorMessage, reload };
}
