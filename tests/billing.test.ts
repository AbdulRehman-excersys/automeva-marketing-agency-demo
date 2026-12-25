import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import type { Ctx } from "@/domain/context";
import {
  billingTotals,
  decideExtraWork,
  invoiceState,
  payInvoice,
  requestExtraWork,
} from "@/domain/logic/billing";
import { toDateKey } from "@/lib/date";

const now = new Date("2026-03-10T12:00:00");
let count = 0;
const ctx: Ctx = { now: () => now, id: (prefix) => `${prefix}_t${(count += 1)}` };
const today = toDateKey(now);

describe("billing", () => {
  const seed = createSeed(now);
  const clientId = seed.clients.find((client) => client.status === "Active")!.id;

  it("has one overdue invoice in the sample data", () => {
    expect(seed.invoices.filter((i) => invoiceState(i, today) === "Overdue")).toHaveLength(1);
  });

  it("bills extra work only after the client approves, and only once", () => {
    const asked = requestExtraWork(seed, ctx, { clientId, title: "Extra page", amount: 500 });
    expect(asked.invoices).toHaveLength(seed.invoices.length);
    const approved = decideExtraWork(asked, ctx, asked.extras[0]!.id, true);
    expect(approved.invoices).toHaveLength(seed.invoices.length + 1);
    expect(decideExtraWork(approved, ctx, approved.extras[0]!.id, true)).toBe(approved);
  });

  it("does not bill declined work", () => {
    const asked = requestExtraWork(seed, ctx, { clientId, title: "Extra page", amount: 500 });
    const declined = decideExtraWork(asked, ctx, asked.extras[0]!.id, false);
    expect(declined.invoices).toHaveLength(seed.invoices.length);
  });

  it("moves a paid invoice from outstanding to collected", () => {
    const open = seed.invoices.find((i) => i.status === "Sent")!;
    const before = billingTotals(seed.invoices, today);
    const after = billingTotals(payInvoice(seed, ctx, open.id).invoices, today);
    expect(after.outstanding).toBe(before.outstanding - open.amount);
    expect(after.collected).toBe(before.collected + open.amount);
  });
});
