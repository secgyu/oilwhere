import { useSyncExternalStore } from "react";

/**
 * 즐겨찾기 주유소 저장소.
 * 백엔드가 없으므로 기기 localStorage 에 즐겨찾기한 주유소의 UNI_ID 목록을 저장해요.
 * useSyncExternalStore 로 구독해 화면 간 상태가 즉시 동기화돼요.
 */
const STORAGE_KEY = "oilwhere.favorites.v1";

let cache: string[] | null = null;
const listeners = new Set<() => void>();

function readFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw == null) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function getSnapshot(): string[] {
  if (cache == null) cache = readFromStorage();
  return cache;
}

function commit(ids: string[]): void {
  cache = ids;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // 저장 실패(용량 초과 등)는 무시하고 메모리 캐시만 갱신해요.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const favoritesStore = {
  getAll: getSnapshot,
  has(id: string): boolean {
    return getSnapshot().includes(id);
  },
  add(id: string): void {
    const ids = getSnapshot();
    if (!ids.includes(id)) commit([id, ...ids]);
  },
  remove(id: string): void {
    commit(getSnapshot().filter((value) => value !== id));
  },
  toggle(id: string): void {
    if (getSnapshot().includes(id)) this.remove(id);
    else this.add(id);
  },
};

/** 즐겨찾기한 주유소 ID 목록을 구독해요. */
export function useFavoriteIds(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** 특정 주유소가 즐겨찾기 되어 있는지 구독해요. */
export function useIsFavorite(id: string): boolean {
  return useFavoriteIds().includes(id);
}
