import { beforeEach, describe, expect, it } from "vitest";
import { SEED_CLIENT_IDS } from "@/data/seed";
import { guideSteps } from "@/domain/logic/demo-guide";
import { journeyOf } from "@/domain/logic/journey";
import { toDateKey } from "@/lib/date";
import { useAppStore } from "@/store/app-store";
import { runDemoStep } from "@/store/demo-run";

const data = () => useAppStore.getState().data!;
const steps = () => guideSteps(data(), SEED_CLIENT_IDS);

describe("guided demo", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useAppStore.getState().hydrate();
    useAppStore.getState().reset();
  });

  it("reaches the end using only the presenter bar, never repeating a step", () => {
    const performed: string[] = [];
    let next = steps().find((step) => !step.done);
    while (next) {
      expect(performed).not.toContain(next.id);
      performed.push(next.id);
      expect(runDemoStep(next.id)).not.toBeNull();
      next = steps().find((step) => !step.done);
    }
    expect(performed).toContain("launch");
    expect(performed).toContain("decide");
    expect(performed).toContain("pay");
    const story = data().clients.find((client) => !SEED_CLIENT_IDS.has(client.id))!;
    const mine = data().invoices.filter((item) => item.clientId === story.id);
    expect(mine.map((item) => item.status)).toEqual(["Paid", "Paid"]);
  });

  it("does not ask to send a report that is already approved", () => {
    for (const report of data().reports.filter((item) => item.status === "Approved"))
      expect(journeyOf(data(), report.clientId).next).toBeNull();
  });

  it("starts a launched campaign today and keeps its length", () => {
    for (const step of ["sign", "open", "collect", "brief", "tasks", "launch"] as const)
      runDemoStep(step);
    const campaign = data().campaigns[0]!;
    expect(campaign.status).toBe("Active");
    expect(campaign.startDate <= toDateKey(new Date())).toBe(true);
    expect(campaign.endDate > campaign.startDate).toBe(true);
  });
});
