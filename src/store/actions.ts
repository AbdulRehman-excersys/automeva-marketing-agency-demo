/** UI-facing commands: bind pure use-cases to the store with real time and IDs. */
import { defaultCtx as ctx } from "@/domain/context";
import * as approvals from "@/domain/logic/approvals";
import * as automations from "@/domain/logic/automations";
import * as billing from "@/domain/logic/billing";
import * as campaigns from "@/domain/logic/campaigns";
import * as clients from "@/domain/logic/clients";
import * as onboarding from "@/domain/logic/onboarding";
import * as reports from "@/domain/logic/reports";
import * as tasks from "@/domain/logic/tasks";
import * as workspace from "@/domain/logic/workspace";
import type * as T from "@/domain/types";
import { useAppStore } from "./app-store";

const apply = (change: (state: T.AppState) => T.AppState) => useAppStore.getState().apply(change);

/** Runs a use-case that also returns a new ID. */
function applyWith<R extends { state: T.AppState }>(change: (state: T.AppState) => R): R | null {
  let result: R | null = null;
  apply((state) => (result = change(state)).state);
  return result;
}

export const actions = {
  signClient: (input: clients.NewClientInput) =>
    applyWith((s) => clients.signClient(s, ctx, input))?.clientId ?? null,
  setClientStatus: (id: string, status: T.ClientStatus) =>
    apply((s) => clients.setClientStatus(s, ctx, id, status)),
  assignManager: (id: string, managerId: string | null) =>
    apply((s) => clients.assignManager(s, ctx, id, managerId)),
  addNote: (id: string, body: string) => apply((s) => clients.addNote(s, ctx, id, body)),
  toggleChecklist: (clientId: string, itemId: string) =>
    apply((s) => clients.toggleChecklist(s, clientId, itemId)),

  startOnboarding: (clientId: string) =>
    apply((s) => automations.startOnboarding(s, ctx, clientId)),
  saveDraft: <K extends T.OnboardingSection>(
    id: string,
    section: K,
    value: T.OnboardingData[K],
    step: number,
  ) => apply((s) => onboarding.saveDraft(s, ctx, id, section, value, step)),
  completeSection: <K extends T.OnboardingSection>(
    id: string,
    section: K,
    value: T.OnboardingData[K],
  ) => apply((s) => onboarding.completeSection(s, ctx, id, section, value)),
  setOnboardingStep: (id: string, step: number) => apply((s) => onboarding.setStep(s, id, step)),
  generateBrief: (id: string) => apply((s) => onboarding.generateBrief(s, ctx, id)),
  completeOnboarding: (id: string) =>
    applyWith((s) => onboarding.completeOnboarding(s, ctx, id))?.campaignId ?? null,
  createPlannedTasks: (campaignId: string) =>
    apply((s) => onboarding.createPlannedTasks(s, ctx, campaignId)),

  createCampaign: (input: campaigns.CampaignInput) =>
    applyWith((s) => campaigns.createCampaign(s, ctx, input))?.campaignId ?? null,
  launchCampaign: (id: string) => apply((s) => campaigns.launchCampaign(s, ctx, id)),
  updateCampaign: (id: string, patch: Partial<campaigns.CampaignInput>) =>
    apply((s) => campaigns.updateCampaign(s, ctx, id, patch)),

  createTask: (input: tasks.TaskInput) => apply((s) => tasks.createTask(s, ctx, input)),
  updateTask: (id: string, patch: Partial<tasks.TaskInput>) =>
    apply((s) => tasks.updateTask(s, ctx, id, patch)),
  balanceAssignments: (taskIds: string[]) =>
    apply((s) => tasks.balanceAssignments(s, ctx, taskIds)),

  generateReport: (campaignId: string, days: number) =>
    applyWith((s) => reports.generateReport(s, ctx, campaignId, days))?.reportId ?? null,
  setReportStatus: (id: string, status: Exclude<T.ReportStatus, "Draft">) =>
    apply((s) => reports.setReportStatus(s, ctx, id, status)),

  requestApproval: (input: approvals.ApprovalInput) =>
    apply((s) => approvals.requestApproval(s, ctx, input)),
  sendReport: (reportId: string) => apply((s) => approvals.sendReport(s, ctx, reportId)),
  decideApproval: (id: string, status: "Approved" | "Revisions requested", feedback?: string) =>
    apply((s) => approvals.decideApproval(s, ctx, id, status, feedback)),
  addApprovalComment: (id: string, body: string) =>
    apply((s) => approvals.addApprovalComment(s, ctx, id, body)),

  sendInvoice: (id: string) => apply((s) => billing.sendInvoice(s, ctx, id)),
  remindInvoice: (id: string) => apply((s) => billing.remindInvoice(s, ctx, id)),
  payInvoice: (id: string) => apply((s) => billing.payInvoice(s, ctx, id)),
  requestExtraWork: (input: billing.ExtraWorkInput) =>
    apply((s) => billing.requestExtraWork(s, ctx, input)),
  decideExtraWork: (id: string, approve: boolean) =>
    apply((s) => billing.decideExtraWork(s, ctx, id, approve)),

  toggleAutomation: (id: string, enabled: boolean) =>
    apply((s) => automations.toggleAutomation(s, ctx, id, enabled)),
  runAutomation: (id: string) => apply((s) => automations.runAutomation(s, ctx, id)),

  updateSettings: (patch: Partial<T.Settings>) => apply((s) => workspace.updateSettings(s, patch)),
  addTeamMember: (input: workspace.MemberInput) =>
    apply((s) => workspace.addTeamMember(s, ctx, input)),
  updateTeamMember: (id: string, patch: Partial<T.TeamMember>) =>
    apply((s) => workspace.updateTeamMember(s, id, patch)),
  markNotificationsRead: (id?: string) => apply((s) => workspace.markRead(s, id)),
  resetDemo: () => useAppStore.getState().reset(),
};
