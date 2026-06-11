import { useEffect } from "react";

import type { LatLng } from "../lib/coords";
import { setUserLocation } from "../lib/userLocation";
import { useCurrentLocation, type LocationStatus } from "./useCurrentLocation";

export interface LocationSource {
  /** 검색 기준이 되는 현재 위치 좌표 */
  coords: LatLng | null;
  /** 헤더에 표시할 위치 이름 */
  label: string;
  /** GPS 권한/조회 상태 */
  gpsStatus: LocationStatus;
  gpsError: string | null;
  /** 현재 위치를 다시 요청해요. */
  requestGps: () => void;
}

/** 기기 GPS로 현재 위치를 다루는 훅이에요. */
export function useLocationSource(): LocationSource {
  const gps = useCurrentLocation();
  const label = gps.status === "granted" ? "현재 위치" : "위치 확인 중";

  // 다른 화면(상세 등)에서 거리 계산에 쓸 수 있게 마지막 위치를 공유 저장소에 기록해요.
  useEffect(() => {
    setUserLocation(gps.location);
  }, [gps.location]);

  return {
    coords: gps.location,
    label,
    gpsStatus: gps.status,
    gpsError: gps.errorMessage,
    requestGps: gps.request,
  };
}
