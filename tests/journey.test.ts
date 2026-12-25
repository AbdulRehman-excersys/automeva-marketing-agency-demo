import { describe, expect, it } from "vitest";
import { journeyOf, spotlightClient } from "@/domain/logic/journey";
import { completeOnboarding, generateBrief } from "@/domain/logic/onboarding";
import { balanceAssignments } from "@/domain/logic/tasks";
import { updateCampaign } from "@/domain/logic/campaigns";
import { answered, seed, signed } from "./helpers";

function onboarded() {
  const { ctx, state, clientId } = answered();
  const done = completeOnboarding(generateBrief(state, ctx, clientId), ctx, clientId);
  return { ctx, clientId, state: done.state, campaignId: done.campaignId! };
}

describe("client line", () => {
  it("starts at signed, points to onboarding, and follows the newest client", () => {
    const { state, clientId } = signed();
    expect(journeyOf(state, clientId)).toMatchObject({
      reached: 1,
      next: { label: "Run onboarding", href: `/onboarding/${clientId}` },
    });
    expect(spotlightClient(state)?.id).toBe(clientId);
  });

  it("moves on as tasks are assigned and the campaign goes live", () => {
    const { ctx, state, clientId, campaignId } = onboarded();
    expect(journeyOf(state, clientId).next?.label).toBe("Assign the team");

    const ids = state.tasks.filter((t) => t.clientId === clientId).map((t) => t.id);
    const assigned = balanceAssignments(state, ctx, ids);
    expect(journeyOf(assigned, clientId).next?.label).toBe("Launch the campaign");

    const live = updateCampaign(assigned, ctx, campaignId, { status: "Active" });
    expect(journeyOf(live, clientId).next?.label).toBe("Generate a report");
  });
});

describe("balance workload", () => {
  it("assigns every task, skips people on leave and leaves existing owners alone", () => {
    const { ctx, state, clientId } = onboarded();
    const away = state.team.find((member) => member.status === "On leave")!;
    const ids = state.tasks.filter((t) => t.clientId === clientId).map((t) => t.id);
    const next = balanceAssignments(state, ctx, ids);
    const owners = next.tasks.filter((t) => t.clientId === clientId).map((t) => t.assigneeId);

    expect(owners).toHaveLength(5);
    expect(owners.every(Boolean)).toBe(true);
    expect(owners).not.toContain(away.id);
    expect(balanceAssignments(next, ctx, ids)).toBe(next);
  });
});

describe("seeded onboarding client", () => {
  it("stays at signed until onboarding is finished, even with tasks on file", () => {
    const state = seed();
    const client = state.clients.find((item) => item.status === "Onboarding")!;
    expect(journeyOf(state, client.id).reached).toBe(1);
  });
});
