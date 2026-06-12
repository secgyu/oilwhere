import { useSyncExternalStore } from "react";

import { isInKorea, type LatLng } from "./coords";

const STORAGE_KEY = "oilwhere.lastLocation";

function readStored(): LatLng | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw == null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed != null &&
      typeof parsed === "object" &&
      typeof (parsed as LatLng).lat === "number" &&
      typeof (parsed as LatLng).lng === "number"
    ) {
      return parsed as LatLng;
    }
  } catch {
    // 무시하고 null
  }
  return null;
}

/** 마지막으로 확인된 사용자 GPS 위치를 화면 간에 공유해요. (상세 화면의 거리 계산 등) */
let current: LatLng | null = readStored();
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function setUserLocation(location: LatLng | null): void {
  if (location == null) return;
  if (current != null && current.lat === location.lat && current.lng === location.lng) return;
  current = location;
  // 다음 진입/리로드 때 서울 기본값 대신 직전 위치에서 시작하도록 저장해요. (국내 좌표만)
  if (isInKorea(location)) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(location));
    } catch {
      // 저장 실패는 무시
    }
  }
  emit();
}

export function getUserLocation(): LatLng | null {
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useUserLocation(): LatLng | null {
  return useSyncExternalStore(subscribe, getUserLocation, getUserLocation);
}
