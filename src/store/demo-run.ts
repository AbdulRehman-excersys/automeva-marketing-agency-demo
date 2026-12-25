/** Performs one step of the guided demo with sample data, then says where to look. */
import { SEED_CLIENT_IDS } from "@/data/seed";
import type { GuideStepId } from "@/domain/logic/demo-guide";
import { SECTION_STEPS } from "@/domain/logic/onboarding";
import { sampleAnswers, sampleClient, sampleExtraWork } from "@/domain/logic/samples";
import type { OnboardingSection } from "@/domain/types";
import { actions } from "./actions";
import { useAppStore } from "./app-store";

const read = () => useAppStore.getState().data!;

/** The newest client signed during this demo: the one the storyline follows. */
const storyClient = () =>
  [...read().clients].reverse().find((client) => !SEED_CLIENT_IDS.has(client.id));

function answer(clientId: string, section: OnboardingSection) {
  const record = read().onboardings.find((item) => item.clientId === clientId);
  if (!record || record.completedSections.includes(section)) return;
  actions.completeSection(clientId, section, sampleAnswers(section, record.data));
}

export function runDemoStep(step: GuideStepId): string | null {
  if (step === "sign") {
    actions.signClient(sampleClient(read().settings.services));
    return "/";
  }
  if (step === "dashboard" || step === "review") return "/";

  const clientId = storyClient()?.id;
  if (!clientId) return null;
  const state = read();
  const onboarding = `/onboarding/${clientId}`;
  const campaign = () => read().campaigns.find((item) => item.clientId === clientId);
  const report = () => read().reports.find((item) => item.clientId === clientId);
  const approval = () =>
    read().approvals.find((item) => item.clientId === clientId && item.type === "Report");

  switch (step) {
    case "open":
    case "collect": {
      if (!state.onboardings.some((item) => item.clientId === clientId))
        actions.startOnboarding(clientId);
      const sections = step === "open" ? SECTION_STEPS.slice(0, 1) : SECTION_STEPS;
      sections.forEach((section) => answer(clientId, section));
      actions.setOnboardingStep(clientId, sections.length);
      return onboarding;
    }
    case "brief":
      actions.generateBrief(clientId);
      return onboarding;
    case "tasks": {
      actions.completeOnboarding(clientId);
      const created = campaign();
      // Covers the task automation being switched off; it does nothing if tasks exist.
      if (created) actions.createPlannedTasks(created.id);
      return onboarding;
    }
    case "invoice": {
      const draft = state.invoices.find(
        (item) => item.clientId === clientId && item.status === "Draft",
      );
      if (!draft) return null;
      actions.sendInvoice(draft.id);
      return "/billing";
    }
    case "extra":
      actions.requestExtraWork({ clientId, ...sampleExtraWork() });
      return "/billing?tab=extra";
    case "pay": {
      read()
        .extras.filter((item) => item.clientId === clientId)
        .forEach((item) => actions.decideExtraWork(item.id, true));
      read()
        .invoices.filter((item) => item.clientId === clientId)
        .forEach((item) => {
          actions.sendInvoice(item.id);
          actions.payInvoice(item.id);
        });
      return `/portal/${clientId}`;
    }
    case "assign":
      actions.balanceAssignments(
        state.tasks.filter((task) => task.clientId === clientId).map((task) => task.id),
      );
      return `/tasks?client=${clientId}`;
    case "launch": {
      const current = campaign();
      if (!current) return null;
      actions.launchCampaign(current.id);
      return `/campaigns/${current.id}`;
    }
    case "report": {
      const current = campaign();
      const id = current && actions.generateReport(current.id, 30);
      return id ? `/reports/${id}` : null;
    }
    case "approval": {
      const current = report();
      if (!current) return null;
      actions.sendReport(current.id);
      return `/reports/${current.id}`;
    }
    case "decide": {
      const current = approval();
      if (!current) return null;
      actions.decideApproval(current.id, "Approved");
      return `/approvals?item=${current.id}`;
    }
  }
}
