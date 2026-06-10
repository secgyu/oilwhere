import { useCallback, useEffect, useState } from "react";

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

/** 위치/유종/정렬 기준에 맞춰 주변 주유소 목록을 조회해요. */
export function useStations(params: { location: LatLng | null; fuel: FuelCode; sort: SortKey }): UseStationsResult {
  const { location, fuel, sort } = params;
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  useEffect(() => {
    if (location == null) return;

    let cancelled = false;
    setLoading(true);
    setErrorMessage(null);

    fetchNearbyStations({ location, fuel, sort })
      .then((result) => {
        if (!cancelled) setStations(result);
      })
      .catch((error) => {
        if (cancelled) return;
        setStations([]);
        setErrorMessage(error instanceof OpinetError ? error.message : "주유소 정보를 불러오는 중 문제가 생겼어요.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [location, fuel, sort, reloadToken]);

  return { stations, loading, errorMessage, reload };
}
