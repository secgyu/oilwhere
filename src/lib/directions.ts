import { openURL } from "@apps-in-toss/web-framework";

import type { LatLng } from "./coords";

/** 토스 브릿지(openURL)로 외부 링크/앱을 열어요. 없으면 새 탭으로 대체해요. */
function open(url: string): void {
  try {
    openURL(url);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

export type NavProvider = "kakao" | "naver" | "tmap";

export const NAV_PROVIDERS: { id: NavProvider; label: string }[] = [
  { id: "kakao", label: "카카오맵" },
  { id: "naver", label: "네이버지도" },
  { id: "tmap", label: "티맵" },
];

/** 선택한 내비 앱으로 목적지 길찾기를 열어요. (앱 미설치 시 카카오맵 웹으로 대체) */
export function openNavigation(provider: NavProvider, name: string, position: LatLng): void {
  const enc = encodeURIComponent(name);
  const { lat, lng } = position;

  switch (provider) {
    case "kakao":
      open(`https://map.kakao.com/link/to/${enc},${lat},${lng}`);
      return;
    case "naver":
      open(`nmap://route/car?dlat=${lat}&dlng=${lng}&dname=${enc}&appname=com.oilwhere.app`);
      return;
    case "tmap":
      open(`tmap://route?goalname=${enc}&goalx=${lng}&goaly=${lat}`);
      return;
  }
}

/** 기본(카카오맵) 길찾기. 목록의 빠른 길찾기 버튼에서 사용해요. */
export function openDirections(name: string, position: LatLng): void {
  openNavigation("kakao", name, position);
}

/** 전화 앱으로 전화를 걸어요. */
export function callPhone(tel: string): void {
  const number = tel.replace(/[^0-9+]/g, "");
  if (number.length === 0) return;
  open(`tel:${number}`);
}
