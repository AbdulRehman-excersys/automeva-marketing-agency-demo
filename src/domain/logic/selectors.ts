import { addDays, daysBetween } from "@/lib/date";
import type { AppState, Campaign, Client, Task, TeamMember } from "../types";
import { mergeSeries, simulateSeries } from "./metrics";
import { progressOf } from "./onboarding";

export const isOverdue = (task: Task, today: string) =>
  task.status !== "Done" && task.dueDate < today;

export const openTasks = (tasks: Task[]) => tasks.filter((task) => task.status !== "Done");

export function onboardingProgress(state: AppState, client: Client): number {
  const record = state.onboardings.find((item) => item.clientId === client.id);
  if (record) return progressOf(record);
  const done = client.checklist.filter((item) => item.done).length;
  return client.checklist.length ? Math.round((done / client.checklist.length) * 100) : 0;
}

export function workloadOf(state: AppState, member: TeamMember, today: string) {
  const open = openTasks(state.tasks).filter((task) => task.assigneeId === member.id);
  return {
    open: open.length,
    overdue: open.filter((task) => isOverdue(task, today)).length,
    clients: state.clients.filter(
      (client) => client.accountManagerId === member.id && client.status !== "Churned",
    ),
    load: Math.round((open.length / member.capacity) * 100),
  };
}

export function lastActivity(state: AppState, clientId: string) {
  return state.activity.find((event) => event.clientId === clientId) ?? null;
}

export function dashboardStats(state: AppState, today: string) {
  return {
    clients: state.clients.filter((client) => client.status !== "Churned").length,
    onboarding: state.clients.filter((client) => client.status === "Onboarding").length,
    activeCampaigns: state.campaigns.filter((campaign) => campaign.status === "Active").length,
    awaitingApproval: state.approvals.filter((approval) => approval.status === "Pending").length,
    overdue: state.tasks.filter((task) => isOverdue(task, today)).length,
    dueSoon: openTasks(state.tasks).filter(
      (task) => task.dueDate >= today && daysBetween(today, task.dueDate) <= 7,
    ).length,
  };
}

/** Simulated daily performance across every campaign that was running in the window. */
export function portfolioSeries(campaigns: Campaign[], today: string, days: number) {
  const running = campaigns.filter((campaign) => campaign.status === "Active");
  const end = addDays(today, -1);
  return mergeSeries(running.map((campaign) => simulateSeries(campaign, end, days)));
}
