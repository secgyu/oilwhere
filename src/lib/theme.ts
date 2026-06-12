import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "oilwhere.theme";
const listeners = new Set<() => void>();

const media = typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

/** 사용자가 직접 고른 값. null이면 시스템 설정을 따라요. */
let override: ThemeMode | null = readStored();

function readStored(): ThemeMode | null {
  if (typeof localStorage === "undefined") return null;
  const value = localStorage.getItem(STORAGE_KEY);
  return value === "light" || value === "dark" ? value : null;
}

function systemTheme(): ThemeMode {
  return media?.matches ? "dark" : "light";
}

function resolved(): ThemeMode {
  return override ?? systemTheme();
}

function apply(): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = resolved();
  }
}

function emit(): void {
  apply();
  for (const listener of listeners) listener();
}

media?.addEventListener("change", () => {
  // 사용자가 직접 고르지 않았을 때만 시스템 변화를 반영해요.
  if (override == null) emit();
});

apply();

export function setTheme(mode: ThemeMode): void {
  override = mode;
  if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, mode);
  emit();
}

export function getTheme(): ThemeMode {
  return resolved();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme(): ThemeMode {
  return useSyncExternalStore(subscribe, getTheme, getTheme);
}
