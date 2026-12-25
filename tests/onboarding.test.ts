import { describe, expect, it } from "vitest";
import {
  completeOnboarding,
  createPlannedTasks,
  generateBrief,
  progressOf,
  completeSection,
} from "@/domain/logic/onboarding";
import { toggleAutomation } from "@/domain/logic/automations";
import { sampleAnswers } from "@/domain/logic/samples";
import { onboardingSchemas } from "@/domain/schemas";
import { answered, seed, signed, testCtx } from "./helpers";

describe("onboarding", () => {
  it("opens an onboarding record when a client is signed", () => {
    const { state, clientId } = signed();
    expect(state.onboardings.map((item) => item.clientId)).toContain(clientId);
    expect(state.clients[0]?.status).toBe("Onboarding");
  });

  it("produces sample answers that pass every step's validation", () => {
    const { state, clientId } = signed();
    const record = state.onboardings.find((item) => item.clientId === clientId)!;
    for (const [section, schema] of Object.entries(onboardingSchemas)) {
      const result = schema.safeParse(
        sampleAnswers(section as keyof typeof onboardingSchemas, record.data),
      );
      expect(result.success, section).toBe(true);
    }
  });

  it("will not generate a brief until all sections are complete", () => {
    const { state, clientId, ctx } = signed();
    expect(generateBrief(state, ctx, clientId)).toBe(state);
  });

  it("creates a campaign and tasks on completion", () => {
    const { state, clientId, ctx } = answered();
    const done = completeOnboarding(generateBrief(state, ctx, clientId), ctx, clientId);
    expect(done.state.tasks.filter((task) => task.clientId === clientId)).toHaveLength(5);
    expect(done.state.clients.find((client) => client.id === clientId)?.status).toBe("Active");
    expect(
      done.state.clients
        .find((client) => client.id === clientId)
        ?.checklist.every((item) => item.done),
    ).toBe(true);
    expect(progressOf(done.state.onboardings.find((item) => item.clientId === clientId))).toBe(100);
  });

  it("does not complete twice", () => {
    const { state, clientId, ctx } = answered();
    const done = completeOnboarding(generateBrief(state, ctx, clientId), ctx, clientId).state;
    expect(completeOnboarding(done, ctx, clientId).state).toBe(done);
  });

  it("leaves tasks for manual creation when the automation is off", () => {
    const ctx = testCtx();
    const { state, clientId } = answered(ctx, toggleAutomation(seed(), ctx, "aut_tasks", false));
    const done = completeOnboarding(generateBrief(state, ctx, clientId), ctx, clientId);
    expect(done.state.tasks.filter((task) => task.clientId === clientId)).toHaveLength(0);
    const manual = createPlannedTasks(done.state, ctx, done.campaignId!);
    expect(manual.tasks.filter((task) => task.clientId === clientId)).toHaveLength(5);
  });

  it("discards a stale brief when an answer changes", () => {
    const { state, clientId, ctx } = answered();
    const briefed = generateBrief(state, ctx, clientId);
    const record = briefed.onboardings.find((item) => item.clientId === clientId)!;
    const edited = completeSection(briefed, ctx, clientId, "goals", {
      ...record.data.goals,
      primary: ["Increase bookings"],
    });
    expect(edited.onboardings.find((item) => item.clientId === clientId)?.brief).toBeNull();
  });
});
