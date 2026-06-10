import { Accuracy, getCurrentLocation } from "@apps-in-toss/web-framework";
import { useCallback, useState } from "react";

import type { LatLng } from "../lib/coords";

export type LocationStatus = "idle" | "loading" | "granted" | "denied" | "error";

interface UseCurrentLocationResult {
  status: LocationStatus;
  location: LatLng | null;
  errorMessage: string | null;
  /** 현재 위치를 요청해요. 권한이 없으면 권한 요청 다이얼로그를 띄워요. */
  request: () => Promise<void>;
}

/** 토스 환경에서 위치를 못 가져올 때(예: 일반 브라우저에서 개발) 표준 Web API로 대체해요. */
function fallbackGeolocation(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || navigator.geolocation == null) {
      reject(new Error("위치 정보를 사용할 수 없는 환경이에요."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
}

export function useCurrentLocation(): UseCurrentLocationResult {
  const [status, setStatus] = useState<LocationStatus>("idle");
  const [location, setLocation] = useState<LatLng | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const request = useCallback(async () => {
    setStatus("loading");
    setErrorMessage(null);

    try {
      const response = await getCurrentLocation({ accuracy: Accuracy.Balanced });
      setLocation({
        lat: response.coords.latitude,
        lng: response.coords.longitude,
      });
      setStatus("granted");
      return;
    } catch {
      // 권한이 거부된 경우: 권한 요청 다이얼로그를 한 번 더 시도해요.
      try {
        const permission = await getCurrentLocation.getPermission();
        if (permission !== "allowed") {
          const next = await getCurrentLocation.openPermissionDialog();
          if (next === "allowed") {
            const retry = await getCurrentLocation({ accuracy: Accuracy.Balanced });
            setLocation({
              lat: retry.coords.latitude,
              lng: retry.coords.longitude,
            });
            setStatus("granted");
            return;
          }
          setStatus("denied");
          setErrorMessage("위치 권한이 필요해요. 설정에서 위치 권한을 허용해주세요.");
          return;
        }
      } catch {
        // 토스 브릿지를 못 쓰는 환경 → 표준 Web API로 대체 시도
      }

      try {
        const fallback = await fallbackGeolocation();
        setLocation(fallback);
        setStatus("granted");
      } catch {
        setStatus("error");
        setErrorMessage("위치 정보를 가져오지 못했어요. 잠시 후 다시 시도해주세요.");
      }
    }
  }, []);

  return { status, location, errorMessage, request };
}
