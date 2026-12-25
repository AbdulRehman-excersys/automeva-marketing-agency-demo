/** Fictional demo data. Dates are generated relative to `now` so the demo always looks current. */
import { addDays, toDateKey } from "@/lib/date";
import { simulateSeries } from "@/domain/logic/metrics";
import { writeNarrative } from "@/domain/logic/reports";
import { startOnboarding } from "@/domain/logic/automations";
import type { AppState } from "@/domain/types";
import { buildBilling } from "./billing";
import { buildCampaigns } from "./campaigns";
import { buildClients } from "./clients";
import { buildApprovals, buildAutomations, buildHistory } from "./operations";
import { team } from "./team";
import { buildTasks } from "./tasks";

export const STATE_VERSION = 2;

export function createSeed(now: Date = new Date()): AppState {
  const today = toDateKey(now);
  const day = (offset: number) => addDays(today, offset);
  const ago = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();

  const clients = buildClients(day, ago);
  const state: AppState = {
    version: STATE_VERSION,
    currentUserId: "tm_maya",
    settings: {
      agency: {
        name: "Northlight Studio",
        website: "www.northlight.example",
        city: "London",
        contactEmail: "hello@northlight.example",
      },
      region: "us",
      services: ["Google Ads", "Meta Ads", "SEO", "Social Media", "Email Marketing"],
      workflow: { taskLeadDays: 1, defaultPriority: "Medium" },
      notifications: { onboarding: true, approvals: true, overdue: true, launch: true },
      assistant: { detail: "Detailed", includeRecommendations: true },
    },
    team,
    clients,
    ...buildBilling(clients, day, ago),
    campaigns: buildCampaigns(day),
    tasks: buildTasks(day, ago),
    onboardings: [],
    approvals: buildApprovals(ago),
    reports: [],
    automations: buildAutomations(),
    ...buildHistory(ago),
  };

  const reportFor = (
    id: string,
    campaignId: string,
    status: "Approved" | "Pending approval",
    hours: number,
  ) => {
    const campaign = state.campaigns.find((item) => item.id === campaignId)!;
    const series = simulateSeries(campaign, day(-1), 30);
    return {
      id,
      clientId: campaign.clientId,
      campaignId,
      periodDays: 30,
      periodStart: series[0]!.date,
      periodEnd: day(-1),
      createdAt: ago(hours),
      status,
      series,
      ...writeNarrative(state, campaign, series),
    };
  };
  state.reports = [
    reportFor("rep_harbour", "cmp_harbour_search", "Pending approval", 20),
    reportFor("rep_verde", "cmp_verde_meta", "Approved", 24 * 9),
  ];
  return withPartialOnboarding(state, now);
}

/** Brightwell has answered the first three steps, so there is a saved workflow to resume. */
function withPartialOnboarding(state: AppState, now: Date): AppState {
  const next = startOnboarding(
    state,
    { now: () => now, id: (prefix) => `${prefix}_seed` },
    "cli_brightwell",
  );
  return {
    ...next,
    onboardings: next.onboardings.map((item) => ({
      ...item,
      step: 3,
      completedSections: ["company", "goals", "services"],
      data: {
        ...item.data,
        goals: {
          primary: ["Generate qualified leads", "Grow organic traffic"],
          successLooksLike: "A steady flow of qualified enquiries for the employment law practice.",
        },
      },
    })),
  };
}

export const SEED_CLIENT_IDS = new Set([
  "cli_harbour",
  "cli_verde",
  "cli_atlas",
  "cli_meridian",
  "cli_fernway",
  "cli_kestrel",
  "cli_brightwell",
  "cli_cobalt",
]);
