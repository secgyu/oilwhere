import { useEffect, useState } from "react";

import { fetchStationDetail } from "../api/opinet";
import { fuelLabel } from "../config/fuels";
import type { StationDetail } from "../types";

export interface FavoriteStation {
  id: string;
  name: string;
  brandCode: string;
  address: string;
  isSelf: boolean;
  /** 대표 가격 (휘발유 우선, 없으면 가장 먼저 조회되는 유종) */
  price: number;
  /** 대표 가격의 유종 라벨 (예: 휘발유) */
  fuelLabel: string;
}

function toFavoriteStation(detail: StationDetail): FavoriteStation {
  const preferred =
    detail.prices.B027 > 0 ? "B027" : Object.keys(detail.prices).find((code) => detail.prices[code] > 0);
  return {
    id: detail.id,
    name: detail.name,
    brandCode: detail.brandCode,
    address: detail.address,
    isSelf: detail.isSelf,
    price: preferred != null ? detail.prices[preferred] : 0,
    fuelLabel: preferred != null ? fuelLabel(preferred) : "",
  };
}

interface UseFavoriteStationsResult {
  stations: FavoriteStation[];
  loading: boolean;
  errorMessage: string | null;
}

/** 즐겨찾기한 주유소 ID 목록의 실제 상세 정보를 오피넷에서 조회해요. */
export function useFavoriteStations(ids: string[]): UseFavoriteStationsResult {
  const [stations, setStations] = useState<FavoriteStation[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ids 배열 자체는 매번 새 참조일 수 있어, 내용 기반 키로 의존성을 고정해요.
  const idsKey = ids.join(",");

  useEffect(() => {
    if (ids.length === 0) {
      setStations([]);
      setErrorMessage(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMessage(null);

    Promise.allSettled(ids.map((id) => fetchStationDetail(id)))
      .then((results) => {
        if (cancelled) return;
        const ok = results
          .filter((r): r is PromiseFulfilledResult<StationDetail> => r.status === "fulfilled")
          .map((r) => toFavoriteStation(r.value));
        setStations(ok);
        if (ok.length === 0) setErrorMessage("즐겨찾기 정보를 불러오지 못했어요.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  return { stations, loading, errorMessage };
}
