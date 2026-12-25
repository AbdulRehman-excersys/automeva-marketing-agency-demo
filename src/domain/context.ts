/** Time and ID generation are injected so every use-case is deterministic under test. */
import { toDateKey } from "@/lib/date";
import { createId } from "@/lib/utils";

export interface Ctx {
  now: () => Date;
  id: (prefix: string) => string;
}

export const defaultCtx: Ctx = { now: () => new Date(), id: createId };

export const nowIso = (ctx: Ctx) => ctx.now().toISOString();
export const todayKey = (ctx: Ctx) => toDateKey(ctx.now());
