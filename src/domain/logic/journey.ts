/** The client line: where each client stands between signing and an approved report. */
import type { AppState } from "../types";

export const STAGES = [
  { id: "signed", label: "Signed" },
  { id: "onboarded", label: "Onboarded" },
  { id: "planned", label: "Planned" },
  { id: "assigned", label: "Assigned" },
  { id: "live", label: "Live" },
  { id: "reported", label: "Reported" },
  { id: "approved", label: "Approved" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];

export interface NextAction {
  label: string;
  hint: string;
  href: string;
  /** `data-tour` value of the control that completes this action. */
  target: string;
}

export interface Journey {
  clientId: string;
  /** Number of stages completed, 1 to 7. */
  reached: number;
  next: NextAction | null;
}

export function journeyOf(state: AppState, clientId: string): Journey {
  const onboarding = state.onboardings.find((item) => item.clientId === clientId);
  const client = state.clients.find((item) => item.id === clientId);
  const campaigns = state.campaigns.filter((item) => item.clientId === clientId);
  const tasks = state.tasks.filter((item) => item.clientId === clientId);
  const reports = state.reports.filter((item) => item.clientId === clientId);
  const approvals = state.approvals.filter((item) => item.clientId === clientId);

  const approved =
    reports.some((item) => item.status === "Approved") ||
    approvals.some((item) => item.type === "Report" && item.status === "Approved");
  const reported = reports.length > 0;
  const live = campaigns.some((item) => ["Active", "Paused", "Completed"].includes(item.status));
  const assigned = tasks.some((item) => item.assigneeId);
  const planned = tasks.length > 0;
  const onboarded = onboarding ? Boolean(onboarding.completedAt) : client?.status !== "Onboarding";

  // A later milestone implies the earlier ones, so seeded clients read correctly.
  const done = [true, onboarded, planned, assigned, live, reported, approved];
  // While onboarding is open, nothing later counts, whatever records already exist.
  const reached = onboarded ? done.lastIndexOf(true) + 1 : 1;

  const campaign = campaigns[0];
  const report = reports[0];
  const pending = approvals.find((item) => item.type === "Report" && item.status !== "Approved");
  const actions: Array<NextAction | null> = [
    null,
    {
      label: "Run onboarding",
      target: "onboarding-next",
      hint: "Collect requirements and generate the brief",
      href: `/onboarding/${clientId}`,
    },
    {
      label: "Create the task plan",
      target: "onboarding-next",
      hint: "Turn the brief into delivery tasks",
      href: `/onboarding/${clientId}`,
    },
    {
      label: "Assign the team",
      target: "assign",
      hint: "Give every task an owner",
      href: `/tasks?client=${clientId}`,
    },
    {
      label: "Launch the campaign",
      target: "launch",
      hint: "Set the campaign to Active",
      href: campaign ? `/campaigns/${campaign.id}` : "/campaigns",
    },
    {
      label: "Generate a report",
      target: "generate-report",
      hint: "Build the client-ready performance preview",
      href: campaign ? `/reports?campaign=${campaign.id}` : "/reports",
    },
    pending
      ? {
          label: "Get client approval",
          target: "decide",
          hint: "Record the client's decision",
          href: `/approvals?item=${pending.id}`,
        }
      : {
          label: "Send for approval",
          target: "send-approval",
          hint: "Ask the client to sign off the report",
          href: report ? `/reports/${report.id}` : "/reports",
        },
  ];

  return { clientId, reached, next: actions[reached] ?? null };
}

/** The client the dashboard follows: the newest one, by start date then insertion order. */
export function spotlightClient(state: AppState) {
  return [...state.clients]
    .filter((client) => client.status !== "Churned")
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
}
