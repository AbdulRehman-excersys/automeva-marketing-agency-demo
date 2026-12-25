import { nowIso, todayKey, type Ctx } from "../context";
import type { AppState, ChecklistItem, Client, ClientStatus, ServiceType } from "../types";
import { emit } from "./automations";
import { addActivity, updateById } from "./log";

export interface NewClientInput {
  company: string;
  industry: string;
  location: string;
  contactName: string;
  contactEmail: string;
  services: ServiceType[];
  monthlyRetainer: number;
}

export const CHECKLIST_LABELS = [
  "Company information collected",
  "Business goals agreed",
  "Services selected",
  "Target audience defined",
  "Brand assets received",
  "Account details recorded",
  "Campaign objectives set",
  "Account manager assigned",
  "Onboarding brief generated",
  "Initial tasks created",
];

export const buildChecklist = (done: number): ChecklistItem[] =>
  CHECKLIST_LABELS.map((label, index) => ({ id: `chk_${index}`, label, done: index < done }));

export function signClient(
  state: AppState,
  ctx: Ctx,
  input: NewClientInput,
): { state: AppState; clientId: string } {
  const client: Client = {
    id: ctx.id("cli"),
    company: input.company,
    industry: input.industry,
    website: `www.${input.company.toLowerCase().replace(/[^a-z0-9]+/g, "") || "client"}.example`,
    location: input.location,
    contact: {
      name: input.contactName,
      role: "Marketing Lead",
      email: input.contactEmail,
      phone: "Not provided",
    },
    servicePackage: input.services.length > 2 ? "Growth retainer" : "Core retainer",
    services: input.services,
    accountManagerId: null,
    status: "Onboarding",
    startDate: todayKey(ctx),
    monthlyRetainer: input.monthlyRetainer,
    objectives: [],
    communication: { channel: "Email", cadence: "Fortnightly call" },
    notes: [],
    assets: [],
    checklist: buildChecklist(0),
  };
  let next: AppState = { ...state, clients: [client, ...state.clients] };
  next = addActivity(next, ctx, {
    kind: "client",
    clientId: client.id,
    message: `signed ${client.company}`,
  });
  next = emit(next, ctx, { type: "client.signed", clientId: client.id });
  return { state: next, clientId: client.id };
}

export function setClientStatus(
  state: AppState,
  ctx: Ctx,
  clientId: string,
  status: ClientStatus,
): AppState {
  const client = state.clients.find((item) => item.id === clientId);
  if (!client || client.status === status) return state;
  const clients = updateById(state.clients, clientId, (item) => ({ ...item, status }));
  return addActivity({ ...state, clients }, ctx, {
    kind: "client",
    clientId,
    message: `set ${client.company} to ${status}`,
  });
}

export function assignManager(
  state: AppState,
  ctx: Ctx,
  clientId: string,
  managerId: string | null,
): AppState {
  const client = state.clients.find((item) => item.id === clientId);
  if (!client || client.accountManagerId === managerId) return state;
  const manager = state.team.find((member) => member.id === managerId);
  const clients = updateById(state.clients, clientId, (item) => ({
    ...item,
    accountManagerId: managerId,
  }));
  return addActivity({ ...state, clients }, ctx, {
    kind: "client",
    clientId,
    message: manager
      ? `assigned ${manager.name} to ${client.company}`
      : `removed the account manager from ${client.company}`,
  });
}

export function addNote(state: AppState, ctx: Ctx, clientId: string, body: string): AppState {
  const client = state.clients.find((item) => item.id === clientId);
  if (!client || !body.trim()) return state;
  const note = {
    id: ctx.id("note"),
    body: body.trim(),
    authorId: state.currentUserId,
    createdAt: nowIso(ctx),
  };
  const clients = updateById(state.clients, clientId, (item) => ({
    ...item,
    notes: [note, ...item.notes],
  }));
  return addActivity({ ...state, clients }, ctx, {
    kind: "client",
    clientId,
    message: `added a note on ${client.company}`,
  });
}

export function toggleChecklist(state: AppState, clientId: string, itemId: string): AppState {
  return {
    ...state,
    clients: updateById(state.clients, clientId, (client) => ({
      ...client,
      checklist: updateById(client.checklist, itemId, (item) => ({ ...item, done: !item.done })),
    })),
  };
}
