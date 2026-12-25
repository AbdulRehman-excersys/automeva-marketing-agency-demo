import type { AppState } from "../types";

export interface GuideStep {
  id: GuideStepId;
  label: string;
  /** What the presenter bar's button says once the screen is open. */
  action: string;
  /** `data-tour` value of the control to highlight. */
  target: string;
  /** What to say or point out while doing it. */
  note: string;
  done: boolean;
  href: string;
}

export type GuideStepId =
  | "sign"
  | "dashboard"
  | "open"
  | "collect"
  | "brief"
  | "tasks"
  | "invoice"
  | "assign"
  | "launch"
  | "report"
  | "approval"
  | "decide"
  | "extra"
  | "pay"
  | "review";

/** Derives the sales storyline from real state, following the first client signed during the demo. */
export function guideSteps(state: AppState, seedClientIds: Set<string>): GuideStep[] {
  const client = [...state.clients].reverse().find((item) => !seedClientIds.has(item.id));
  const id = client?.id;
  const onboarding = state.onboardings.find((item) => item.clientId === id);
  const campaign = state.campaigns.find((item) => item.clientId === id);
  const tasks = state.tasks.filter((item) => item.clientId === id);
  const report = state.reports.find((item) => item.clientId === id);
  const approval = state.approvals.find((item) => item.clientId === id && item.type === "Report");
  const decided = Boolean(approval && approval.status !== "Pending");
  const invoices = state.invoices.filter((item) => item.clientId === id);
  const invoiced = invoices.some((item) => item.kind === "Retainer" && item.status !== "Draft");
  const extra = state.extras.find((item) => item.clientId === id);
  const settled = extra?.status === "Approved" && invoices.every((item) => item.status === "Paid");
  const onboardingHref = id ? `/onboarding/${id}` : "/onboarding";
  const campaignHref = campaign ? `/campaigns/${campaign.id}` : "/campaigns";

  return [
    {
      id: "sign",
      label: "Sign a new client",
      action: "Sign sample client",
      target: "add-client",
      note: "Sign the sample client, or use New client to type your own.",
      done: Boolean(client),
      href: "/clients",
    },
    {
      id: "dashboard",
      label: "See them on the dashboard",
      action: "Show dashboard",
      target: "client-line",
      note: "The new client appears on the client line straight away.",
      done: Boolean(client),
      href: "/",
    },
    {
      id: "open",
      label: "Open the onboarding workflow",
      action: "Start with sample",
      target: "onboarding-next",
      note: "Known details are already filled in.",
      done: Boolean(onboarding && (onboarding.completedSections.length || onboarding.completedAt)),
      href: onboardingHref,
    },
    {
      id: "collect",
      label: "Collect requirements",
      action: "Fill sample answers",
      target: "onboarding-next",
      note: "Use sample answers to move through the eight questions.",
      done: Boolean(onboarding && onboarding.completedSections.length === 8),
      href: onboardingHref,
    },
    {
      id: "brief",
      label: "Generate the AI brief",
      action: "Generate brief",
      target: "onboarding-next",
      note: "Scattered answers become one summary the team can use.",
      done: Boolean(onboarding?.brief),
      href: onboardingHref,
    },
    {
      id: "tasks",
      label: "Create initial tasks",
      action: "Create the plan",
      target: "onboarding-next",
      note: "Finishing onboarding builds the delivery plan.",
      done: tasks.length > 0,
      href: onboardingHref,
    },
    {
      id: "invoice",
      label: "Send the first invoice",
      action: "Send invoice",
      target: "send-invoice",
      note: "The retainer invoice was drafted when onboarding finished.",
      done: invoiced,
      href: "/billing",
    },
    {
      id: "assign",
      label: "Assign tasks to the team",
      action: "Assign the team",
      target: "assign",
      note: "Balance workload assigns every task in one click.",
      done: tasks.some((task) => task.assigneeId),
      href: id ? `/tasks?client=${id}` : "/tasks",
    },
    {
      id: "launch",
      label: "Set the campaign Active",
      action: "Launch campaign",
      target: "launch",
      note: "Performance figures appear, clearly marked as simulated.",
      done: campaign?.status === "Active",
      href: campaignHref,
    },
    {
      id: "report",
      label: "Generate a performance report",
      action: "Generate report",
      target: "generate-report",
      note: "Built in seconds; an automation queues it for client approval.",
      done: Boolean(report),
      href: campaign ? `/reports?campaign=${campaign.id}` : "/reports",
    },
    {
      id: "approval",
      label: "Send it for approval",
      action: "Send for approval",
      target: "send-approval",
      note: "The report enters the client approval queue.",
      done: Boolean(approval),
      href: report ? `/reports/${report.id}` : "/reports",
    },
    {
      id: "decide",
      label: "Record the client's decision",
      action: "Approve report",
      target: "decide",
      note: "Approve on the client's behalf to close the loop.",
      done: decided,
      href: approval ? `/approvals?item=${approval.id}` : "/approvals",
    },
    {
      id: "extra",
      label: "Bill work outside the plan",
      action: "Log extra work",
      target: "log-extra",
      note: "An extra request is priced and sent for approval, not done for free.",
      done: Boolean(extra),
      href: "/billing?tab=extra",
    },
    {
      id: "pay",
      label: "The client approves and pays",
      action: "Approve and pay",
      target: "client-pay",
      note: "Their view: approve the extra work, then pay. Nothing is charged.",
      done: settled,
      href: id ? `/portal/${id}` : "/clients",
    },
    {
      id: "review",
      label: "Review activity on the dashboard",
      action: "Show activity",
      target: "activity",
      note: "Every action is on the record.",
      done: decided && settled,
      href: "/",
    },
  ];
}
