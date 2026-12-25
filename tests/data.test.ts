import { describe, expect, it, beforeEach } from "vitest";
import { createLocalRepository, STORAGE_KEY } from "@/data/repository";
import { SEED_CLIENT_IDS } from "@/data/seed";
import { guideSteps } from "@/domain/logic/demo-guide";
import { simulateSeries, totals } from "@/domain/logic/metrics";
import { dashboardStats } from "@/domain/logic/selectors";
import { seed } from "./helpers";

describe("seed data", () => {
  it("has consistent relationships and unique IDs", () => {
    const s = seed();
    const clients = new Set(s.clients.map((c) => c.id));
    const campaigns = new Set(s.campaigns.map((c) => c.id));
    const team = new Set(s.team.map((m) => m.id));
    for (const c of s.campaigns) expect(clients.has(c.clientId)).toBe(true);
    for (const t of s.tasks) {
      expect(clients.has(t.clientId)).toBe(true);
      if (t.campaignId) expect(campaigns.has(t.campaignId)).toBe(true);
      if (t.assigneeId) expect(team.has(t.assigneeId)).toBe(true);
    }
    for (const list of [s.clients, s.campaigns, s.tasks, s.approvals, s.activity, s.runs]) {
      expect(new Set(list.map((item) => item.id)).size).toBe(list.length);
    }
    expect([...SEED_CLIENT_IDS].every((id) => clients.has(id))).toBe(true);
  });

  it("derives dashboard figures from the data", () => {
    expect(dashboardStats(seed(), "2026-03-10")).toMatchObject({
      clients: 8,
      onboarding: 1,
      activeCampaigns: 7,
      awaitingApproval: 3,
      overdue: 3,
    });
  });

  it("starts the demo guide with nothing done", () => {
    expect(guideSteps(seed(), SEED_CLIENT_IDS).every((step) => !step.done)).toBe(true);
  });
});

describe("simulated metrics", () => {
  const campaign = { id: "c1", type: "Meta Ads" as const, budget: 3000 };
  it("is deterministic and sized to the period", () => {
    expect(simulateSeries(campaign, "2026-03-10", 30)).toEqual(
      simulateSeries(campaign, "2026-03-10", 30),
    );
    expect(simulateSeries(campaign, "2026-03-10", 7)).toHaveLength(7);
  });
  it("handles an empty series", () => {
    expect(totals([])).toMatchObject({ ctr: 0, costPerResult: 0 });
  });
});

describe("repository", () => {
  const repo = createLocalRepository(() => window.localStorage, seed);
  beforeEach(() => window.localStorage.clear());

  it("saves, reloads and resets", () => {
    const state = repo.load();
    repo.save({ ...state, currentUserId: "tm_tom" });
    expect(repo.load().currentUserId).toBe("tm_tom");
    expect(repo.reset().currentUserId).toBe("tm_maya");
  });

  it("recovers from corrupt or outdated data", () => {
    for (const raw of ["{not json", JSON.stringify({ version: 0 })]) {
      window.localStorage.setItem(STORAGE_KEY, raw);
      expect(repo.load().clients).toHaveLength(8);
    }
  });

  it("keeps working when storage is unavailable", () => {
    const blocked = createLocalRepository(() => {
      throw new Error("blocked");
    }, seed);
    expect(blocked.load().clients).toHaveLength(8);
  });
});
