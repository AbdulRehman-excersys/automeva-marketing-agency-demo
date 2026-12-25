/** Persistence boundary. A production build would implement this against an API. */
import type { AppState } from "@/domain/types";
import { createSeed, STATE_VERSION } from "./seed";

export interface DemoRepository {
  load(): AppState;
  save(state: AppState): void;
  reset(): AppState;
}

export const STORAGE_KEY = "automeva.agencyflow.state";

type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const ARRAY_KEYS = [
  "team",
  "clients",
  "campaigns",
  "tasks",
  "onboardings",
  "approvals",
  "reports",
  "invoices",
  "extras",
  "automations",
  "runs",
  "activity",
  "notifications",
] as const;

function isCurrentState(value: unknown): value is AppState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === STATE_VERSION &&
    typeof candidate.settings === "object" &&
    ARRAY_KEYS.every((key) => Array.isArray(candidate[key]))
  );
}

/** `getStore` is a function because merely touching `localStorage` can throw in locked-down browsers. */
export function createLocalRepository(
  getStore: () => KeyValueStore,
  seed: () => AppState = createSeed,
): DemoRepository {
  const save = (state: AppState) => {
    try {
      getStore().setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked: the demo keeps working in memory.
    }
  };
  return {
    load() {
      try {
        const raw = getStore().getItem(STORAGE_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        if (isCurrentState(parsed)) return parsed;
      } catch {
        // Unreadable data falls through to a fresh seed.
      }
      const fresh = seed();
      save(fresh);
      return fresh;
    },
    save,
    reset() {
      try {
        getStore().removeItem(STORAGE_KEY);
      } catch {
        // Ignored for the same reason as above.
      }
      const fresh = seed();
      save(fresh);
      return fresh;
    },
  };
}
