import type { Ctx } from "@/domain/context";
import { sampleAnswers } from "@/domain/logic/samples";
import { signClient } from "@/domain/logic/clients";
import { completeSection, SECTION_STEPS } from "@/domain/logic/onboarding";
import { createSeed } from "@/data/seed";
import type { AppState } from "@/domain/types";

export const NOW = new Date("2026-03-10T10:00:00");

export function testCtx(): Ctx {
  let n = 0;
  return { now: () => NOW, id: (prefix) => `${prefix}_test${(n += 1)}` };
}

export const seed = () => createSeed(NOW);

export const newClient = {
  company: "Solstice Skin Co.",
  industry: "Beauty",
  location: "Dubai, UAE",
  contactName: "Amira Haddou",
  contactEmail: "amira@solstice.example",
  services: ["Meta Ads" as const],
  monthlyRetainer: 7500,
};

export function signed(ctx = testCtx(), state: AppState = seed()) {
  return { ctx, ...signClient(state, ctx, newClient) };
}

export function answered(ctx = testCtx(), initial: AppState = seed()) {
  const { state: withClient, clientId } = signed(ctx, initial);
  let state = withClient;
  for (const section of SECTION_STEPS) {
    const record = state.onboardings.find((item) => item.clientId === clientId)!;
    state = completeSection(state, ctx, clientId, section, sampleAnswers(section, record.data));
  }
  return { ctx, state, clientId };
}
