import { useSyncExternalStore } from "react";

import type { LatLng } from "./coords";

/** 마지막으로 확인된 사용자 GPS 위치를 화면 간에 공유해요. (상세 화면의 거리 계산 등) */
let current: LatLng | null = null;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function setUserLocation(location: LatLng | null): void {
  if (location == null) return;
  if (current != null && current.lat === location.lat && current.lng === location.lng) return;
  current = location;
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
