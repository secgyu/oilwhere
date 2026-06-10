import { openURL } from "@apps-in-toss/web-framework";

import type { LatLng } from "./coords";

/** 카카오맵 길찾기로 목적지를 열어요. 토스 브릿지(openURL)가 없으면 새 탭으로 대체해요. */
export function openDirections(name: string, position: LatLng): void {
  const url = `https://map.kakao.com/link/to/${encodeURIComponent(name)},${position.lat},${position.lng}`;
  try {
    openURL(url);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
