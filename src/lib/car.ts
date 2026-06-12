import { useSyncExternalStore } from "react";

import type { FuelCode } from "../config/fuels";

/**
 * 내 차량 프로필 저장소.
 * 백엔드가 없으므로 기기 localStorage 에 사용자가 등록한 차량 정보를 저장해요.
 * (연료 잔량·연비·주행거리는 외부 API로 알 수 없어 다루지 않아요.)
 */
export interface CarProfile {
  /** 유종 코드 (홈/유가추이 기본 유종과 연동) */
  fuel: FuelCode;
  /** 차종·모델명 (선택) */
  model: string;
  /** 차량 번호 (선택) */
  plate: string;
  /** 제조사(브랜드)명 (선택) */
  maker?: string;
  /** 복합 공인연비 km/L (연비 API에서 가져온 값, 선택) */
  efficiencyKmL?: number;
}

const STORAGE_KEY = "oilwhere.car.v1";
const FUEL_CODES: FuelCode[] = ["B027", "D047", "B034", "C004", "K015"];

let cache: CarProfile | null | undefined;
const listeners = new Set<() => void>();

function readFromStorage(): CarProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw == null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed != null && typeof parsed === "object" && "fuel" in parsed) {
      const value = parsed as Record<string, unknown>;
      const fuel = value.fuel;
      if (typeof fuel === "string" && (FUEL_CODES as string[]).includes(fuel)) {
        return {
          fuel: fuel as FuelCode,
          model: typeof value.model === "string" ? value.model : "",
          plate: typeof value.plate === "string" ? value.plate : "",
          maker: typeof value.maker === "string" ? value.maker : undefined,
          efficiencyKmL:
            typeof value.efficiencyKmL === "number" && Number.isFinite(value.efficiencyKmL)
              ? value.efficiencyKmL
              : undefined,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

function getSnapshot(): CarProfile | null {
  if (cache === undefined) cache = readFromStorage();
  return cache;
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const carStore = {
  get: getSnapshot,
  save(profile: CarProfile): void {
    cache = profile;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // 저장 실패는 무시하고 메모리 캐시만 갱신해요.
    }
    emit();
  },
  clear(): void {
    cache = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // 무시
    }
    emit();
  },
};

/** 등록된 차량 프로필을 구독해요. (없으면 null) */
export function useCarProfile(): CarProfile | null {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
