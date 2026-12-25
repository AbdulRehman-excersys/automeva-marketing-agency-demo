/** Retainer invoices and extra work. Simulated: nothing is sent and no payment is taken. */
import { addDays, toDateKey } from "@/lib/date";
import { nowIso, type Ctx } from "../context";
import type { AppState, ExtraWork, Invoice } from "../types";
import { addActivity, notify, updateById } from "./log";

export const PAYMENT_TERMS_DAYS = 14;
/** Sample blended cost of an hour of agency time, used to estimate profit. */
export const SAMPLE_HOURLY_COST = 45;

export type InvoiceState = Invoice["status"] | "Overdue";

export function invoiceState(invoice: Invoice, today: string): InvoiceState {
  return invoice.status === "Sent" && invoice.dueOn < today ? "Overdue" : invoice.status;
}

const nextNumber = (state: AppState) => `INV-${1001 + state.invoices.length}`;

function addInvoice(
  state: AppState,
  ctx: Ctx,
  input: Pick<Invoice, "clientId" | "kind" | "description" | "amount" | "status">,
): { state: AppState; invoice: Invoice } {
  const today = toDateKey(ctx.now());
  const invoice: Invoice = {
    ...input,
    id: ctx.id("inv"),
    number: nextNumber(state),
    issuedOn: today,
    dueOn: addDays(today, PAYMENT_TERMS_DAYS),
    paidOn: null,
    remindedAt: null,
  };
  return { state: { ...state, invoices: [invoice, ...state.invoices] }, invoice };
}

const companyOf = (state: AppState, clientId: string) =>
  state.clients.find((client) => client.id === clientId)?.company ?? "the client";

/** The first retainer invoice, drafted when onboarding completes. */
export function draftRetainer(state: AppState, ctx: Ctx, clientId: string): AppState {
  const client = state.clients.find((item) => item.id === clientId);
  const exists = state.invoices.some(
    (item) => item.clientId === clientId && item.kind === "Retainer",
  );
  if (!client || exists) return state;
  return addInvoice(state, ctx, {
    clientId,
    kind: "Retainer",
    description: `${client.servicePackage}: first month`,
    amount: client.monthlyRetainer,
    status: "Draft",
  }).state;
}

export function sendInvoice(state: AppState, ctx: Ctx, id: string): AppState {
  const invoice = state.invoices.find((item) => item.id === id);
  if (!invoice || invoice.status !== "Draft") return state;
  const today = toDateKey(ctx.now());
  const next = {
    ...state,
    invoices: updateById(state.invoices, id, (item) => ({
      ...item,
      status: "Sent" as const,
      issuedOn: today,
      dueOn: addDays(today, PAYMENT_TERMS_DAYS),
    })),
  };
  return addActivity(next, ctx, {
    kind: "billing",
    clientId: invoice.clientId,
    message: `sent invoice ${invoice.number} to ${companyOf(state, invoice.clientId)} (simulated)`,
  });
}

export function remindInvoice(state: AppState, ctx: Ctx, id: string): AppState {
  const invoice = state.invoices.find((item) => item.id === id);
  if (!invoice || invoice.status !== "Sent") return state;
  const next = {
    ...state,
    invoices: updateById(state.invoices, id, (item) => ({ ...item, remindedAt: nowIso(ctx) })),
  };
  return addActivity(next, ctx, {
    kind: "billing",
    clientId: invoice.clientId,
    message: `sent a payment reminder for ${invoice.number} (simulated)`,
  });
}

export function payInvoice(state: AppState, ctx: Ctx, id: string): AppState {
  const invoice = state.invoices.find((item) => item.id === id);
  if (!invoice || invoice.status !== "Sent") return state;
  let next: AppState = {
    ...state,
    invoices: updateById(state.invoices, id, (item) => ({
      ...item,
      status: "Paid" as const,
      paidOn: toDateKey(ctx.now()),
    })),
  };
  next = addActivity(next, ctx, {
    kind: "billing",
    clientId: invoice.clientId,
    actor: companyOf(state, invoice.clientId),
    message: `paid invoice ${invoice.number} (simulated)`,
  });
  return notify(next, ctx, {
    category: "approvals",
    title: `${companyOf(state, invoice.clientId)} paid ${invoice.number}`,
    href: "/billing",
  });
}

export type ExtraWorkInput = Pick<ExtraWork, "clientId" | "title" | "amount">;

export function requestExtraWork(state: AppState, ctx: Ctx, input: ExtraWorkInput): AppState {
  const entry: ExtraWork = {
    ...input,
    id: ctx.id("ext"),
    status: "Awaiting client",
    createdAt: nowIso(ctx),
    invoiceId: null,
  };
  return addActivity({ ...state, extras: [entry, ...state.extras] }, ctx, {
    kind: "billing",
    clientId: input.clientId,
    message: `asked ${companyOf(state, input.clientId)} to approve extra work: ${input.title}`,
  });
}

/** Approval bills the work straight away, so it cannot be forgotten. */
export function decideExtraWork(state: AppState, ctx: Ctx, id: string, approve: boolean): AppState {
  const extra = state.extras.find((item) => item.id === id);
  if (!extra || extra.status !== "Awaiting client") return state;
  let next = state;
  let invoiceId: string | null = null;
  if (approve) {
    const added = addInvoice(state, ctx, {
      clientId: extra.clientId,
      kind: "Extra work",
      description: extra.title,
      amount: extra.amount,
      status: "Sent",
    });
    next = added.state;
    invoiceId = added.invoice.id;
  }
  next = {
    ...next,
    extras: updateById(next.extras, id, (item) => ({
      ...item,
      status: approve ? ("Approved" as const) : ("Declined" as const),
      invoiceId,
    })),
  };
  return addActivity(next, ctx, {
    kind: "billing",
    clientId: extra.clientId,
    actor: companyOf(state, extra.clientId),
    message: `${approve ? "approved" : "declined"} extra work: ${extra.title}`,
  });
}

export function billingTotals(invoices: Invoice[], today: string) {
  const since = addDays(today, -30);
  const sum = (items: Invoice[]) => items.reduce((total, item) => total + item.amount, 0);
  return {
    outstanding: sum(invoices.filter((item) => item.status === "Sent")),
    overdue: sum(invoices.filter((item) => invoiceState(item, today) === "Overdue")),
    collected: sum(invoices.filter((item) => item.paidOn !== null && item.paidOn >= since)),
    drafts: invoices.filter((item) => item.status === "Draft").length,
  };
}

/** Estimated from services and task count; a real product would use tracked time. */
export function profitOf(state: AppState, clientId: string) {
  const client = state.clients.find((item) => item.id === clientId);
  if (!client) return null;
  const tasks = state.tasks.filter((item) => item.clientId === clientId).length;
  const hours = client.services.length * 18 + tasks * 4;
  const cost = hours * SAMPLE_HOURLY_COST;
  const margin = client.monthlyRetainer
    ? Math.round(((client.monthlyRetainer - cost) / client.monthlyRetainer) * 100)
    : 0;
  return { retainer: client.monthlyRetainer, hours, cost, margin };
}
