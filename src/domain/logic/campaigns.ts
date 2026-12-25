import { addDays, daysBetween, toDateKey } from "@/lib/date";
import { type Ctx } from "../context";
import type { AppState, Campaign, CampaignStatus } from "../types";
import { emit } from "./automations";
import { addActivity, updateById } from "./log";

export type CampaignInput = Omit<Campaign, "id">;

export function createCampaign(
  state: AppState,
  ctx: Ctx,
  input: CampaignInput,
): { state: AppState; campaignId: string } {
  const campaign: Campaign = { ...input, id: ctx.id("cmp") };
  let next: AppState = { ...state, campaigns: [campaign, ...state.campaigns] };
  next = addActivity(next, ctx, {
    kind: "campaign",
    clientId: campaign.clientId,
    message: `created campaign ${campaign.name}`,
  });
  if (campaign.status === "Scheduled")
    next = emit(next, ctx, { type: "campaign.scheduled", campaignId: campaign.id });
  return { state: next, campaignId: campaign.id };
}

export function updateCampaign(
  state: AppState,
  ctx: Ctx,
  campaignId: string,
  patch: Partial<CampaignInput>,
): AppState {
  const before = state.campaigns.find((item) => item.id === campaignId);
  if (!before) return state;
  const after = { ...before, ...patch };
  if (JSON.stringify(before) === JSON.stringify(after)) return state;
  let next: AppState = {
    ...state,
    campaigns: updateById(state.campaigns, campaignId, () => after),
  };
  const assignee = state.team.find((m) => m.id === after.assigneeId)?.name;
  const message =
    before.status !== after.status
      ? `moved ${after.name} to ${after.status}`
      : before.assigneeId !== after.assigneeId
        ? `${assignee ? `assigned ${assignee} to` : "unassigned"} ${after.name}`
        : `updated ${after.name}`;
  next = addActivity(next, ctx, { kind: "campaign", clientId: after.clientId, message });
  if (before.status !== "Scheduled" && after.status === "Scheduled")
    next = emit(next, ctx, { type: "campaign.scheduled", campaignId });
  return next;
}

export const setCampaignStatus = (
  state: AppState,
  ctx: Ctx,
  campaignId: string,
  status: CampaignStatus,
) => updateCampaign(state, ctx, campaignId, { status });

/** Goes live today: a start date still in the future moves to today, keeping the run length. */
export function launchCampaign(state: AppState, ctx: Ctx, id: string): AppState {
  const campaign = state.campaigns.find((item) => item.id === id);
  if (!campaign || campaign.status === "Active") return state;
  const today = toDateKey(ctx.now());
  const dates =
    campaign.startDate > today
      ? {
          startDate: today,
          endDate: addDays(today, daysBetween(campaign.startDate, campaign.endDate)),
        }
      : {};
  return updateCampaign(state, ctx, id, { status: "Active", ...dates });
}
