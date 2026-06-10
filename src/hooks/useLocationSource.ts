import { useCallback, useState } from "react";

import type { Region } from "../config/regions";
import type { LatLng } from "../lib/coords";
import { useCurrentLocation, type LocationStatus } from "./useCurrentLocation";

export interface LocationSource {
  /** 검색 기준이 되는 좌표 (지역 선택 시 지역 중심, 아니면 GPS) */
  coords: LatLng | null;
  /** 헤더에 표시할 위치 이름 */
  label: string;
  /** GPS 사용 중일 때의 권한/조회 상태 */
  gpsStatus: LocationStatus;
  gpsError: string | null;
  isUsingGps: boolean;
  requestGps: () => void;
  selectRegion: (region: Region) => void;
  useGps: () => void;
}

/** GPS 현재 위치와 수동 지역 선택을 함께 다루는 훅이에요. */
export function useLocationSource(): LocationSource {
  const gps = useCurrentLocation();
  const [region, setRegion] = useState<Region | null>(null);

  const selectRegion = useCallback((next: Region) => setRegion(next), []);
  const useGps = useCallback(() => {
    setRegion(null);
    gps.request();
  }, [gps]);

  const isUsingGps = region == null;
  const coords = isUsingGps ? gps.location : region.center;
  const label = isUsingGps ? (gps.status === "granted" ? "현재 위치" : "위치 확인 중") : region.label;

  return {
    coords,
    label,
    gpsStatus: gps.status,
    gpsError: gps.errorMessage,
    isUsingGps,
    requestGps: gps.request,
    selectRegion,
    useGps,
  };
}
