"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Small per-browser UI preferences. Kept apart from demo data, so a reset leaves them alone. */
const listeners = new Set<() => void>();
const fallback = new Map<string, boolean>();

function read(key: string) {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored !== null) return stored === "1";
  } catch {
    // Storage can be blocked; the in-memory value still works for this visit.
  }
  return fallback.get(key) ?? false;
}

export function setLocalFlag(key: string, value: boolean) {
  fallback.set(key, value);
  try {
    window.localStorage.setItem(key, value ? "1" : "0");
  } catch {
    // See above.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLocalFlag(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => false,
  );
  const set = useCallback((next: boolean) => setLocalFlag(key, next), [key]);
  return [value, set] as const;
}

export const UI_FLAGS = {
  navCollapsed: "agencyflow.ui.nav-collapsed",
  welcomed: "agencyflow.ui.welcomed",
  touring: "agencyflow.ui.touring",
} as const;
