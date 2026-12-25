"use client";

import { create } from "zustand";
import { createLocalRepository } from "@/data/repository";
import type { AppState } from "@/domain/types";

export const repository = createLocalRepository(() => window.localStorage);

interface Store {
  data: AppState | null;
  hydrate: () => void;
  apply: (change: (state: AppState) => AppState) => void;
  reset: () => void;
}

export const useAppStore = create<Store>((set, get) => ({
  data: null,
  hydrate: () => {
    if (!get().data) set({ data: repository.load() });
  },
  apply: (change) => {
    const current = get().data;
    if (!current) return;
    const next = change(current);
    if (next === current) return;
    repository.save(next);
    set({ data: next });
  },
  reset: () => set({ data: repository.reset() }),
}));

/** Screens render only after hydration (see AppShell), so the data is always present here. */
export function useData(): AppState {
  const data = useAppStore((store) => store.data);
  if (!data) throw new Error("Demo data requested before hydration");
  return data;
}
