import type {
  ActivityEvent,
  Approval,
  ApprovalStatus,
  ApprovalType,
  Automation,
  AutomationRun,
  Notification,
} from "@/domain/types";

type Ago = (hours: number) => string;
type Row = [
  string,
  string,
  string | null,
  string,
  ApprovalType,
  string,
  ApprovalStatus,
  number,
  string,
];

const approvalRows: Row[] = [
  [
    "harbour_report",
    "harbour",
    "harbour_search",
    "Freight Quotes Search: 30-day performance report",
    "Report",
    "Monthly results, pacing and recommended next steps.",
    "Pending",
    20,
    "tm_priya",
  ],
  [
    "atlas_creative",
    "atlas",
    "atlas_meta",
    "Membership drive: hero creative set",
    "Creative",
    "Three static and two video variants for the January launch.",
    "Pending",
    44,
    "tm_tom",
  ],
  [
    "verde_copy",
    "verde",
    "verde_meta",
    "Spring menu ad copy",
    "Marketing copy",
    "Primary text and headline options for the seasonal menu.",
    "Pending",
    70,
    "tm_priya",
  ],
  [
    "meridian_plan",
    "meridian",
    "meridian_social",
    "Patient Education Series: campaign plan",
    "Campaign plan",
    "Content pillars, cadence and clinical review process.",
    "Revisions requested",
    96,
    "tm_daniel",
  ],
  [
    "cobalt_concept",
    "cobalt",
    "cobalt_social",
    "“Skip the queue” ad concepts",
    "Ad concept",
    "Two commuter-focused concepts with storyboards.",
    "Approved",
    150,
    "tm_priya",
  ],
];

export function buildApprovals(ago: Ago): Approval[] {
  return approvalRows.map(
    ([key, client, campaign, title, type, summary, status, hours, managerId]) => ({
      id: `apr_${key}`,
      clientId: `cli_${client}`,
      campaignId: campaign ? `cmp_${campaign}` : null,
      reportId: key === "harbour_report" ? "rep_harbour" : null,
      title,
      type,
      summary,
      managerId,
      status,
      submittedAt: ago(hours),
      comments:
        status === "Revisions requested"
          ? [
              {
                id: `cmt_${key}`,
                author: "Dr. Layla Mansour (client, simulated)",
                body: "Please add the clinical review step before anything is scheduled.",
                at: ago(hours - 20),
              },
            ]
          : [],
      timeline: [
        ...(status === "Pending"
          ? []
          : [
              {
                id: `his_${key}_d`,
                message:
                  status === "Approved"
                    ? "Client approved (simulated)"
                    : "Client requested revisions (simulated)",
                at: ago(hours - 20),
              },
            ]),
        { id: `his_${key}_s`, message: "Submitted for client approval", at: ago(hours) },
      ],
    }),
  );
}

export function buildAutomations(): Automation[] {
  return [
    {
      id: "aut_signed",
      name: "New client onboarding",
      trigger: "client.signed",
      triggerLabel: "New client signed",
      actions: ["Open an onboarding record", "Pre-fill known company details", "Notify the team"],
      enabled: true,
    },
    {
      id: "aut_tasks",
      name: "Onboarding to delivery",
      trigger: "onboarding.completed",
      triggerLabel: "Onboarding completed",
      actions: ["Create five initial campaign tasks", "Set due dates from workflow preferences"],
      enabled: true,
    },
    {
      id: "aut_launch",
      name: "Launch readiness alert",
      trigger: "campaign.scheduled",
      triggerLabel: "Campaign scheduled for launch",
      actions: ["Calculate days to launch", "Notify the team"],
      enabled: true,
    },
    {
      id: "aut_report",
      name: "Report sign-off",
      trigger: "report.generated",
      triggerLabel: "Report generated",
      actions: [
        "Create an approval request",
        "Assign the account manager",
        "Set report to pending approval",
      ],
      enabled: true,
    },
    {
      id: "aut_revision",
      name: "Revision follow-up",
      trigger: "approval.revision_requested",
      triggerLabel: "Client requests revision",
      actions: ["Create a high-priority revision task", "Assign it to the account manager"],
      enabled: true,
    },
    {
      id: "aut_overdue",
      name: "Overdue escalation",
      trigger: "task.overdue",
      triggerLabel: "Task overdue (checked on Run now)",
      actions: ["Find the oldest overdue task", "Notify the account manager"],
      enabled: true,
    },
  ];
}

export function buildHistory(ago: Ago): {
  runs: AutomationRun[];
  activity: ActivityEvent[];
  notifications: Notification[];
} {
  const run = (n: number, automationId: string, hours: number, detail: string): AutomationRun => ({
    id: `run_${n}`,
    automationId,
    at: ago(hours),
    result: "Success",
    detail,
    manual: false,
  });
  const event = (
    n: number,
    hours: number,
    actor: string,
    message: string,
    kind: ActivityEvent["kind"],
    client: string | null,
  ): ActivityEvent => ({
    id: `act_${n}`,
    at: ago(hours),
    actor,
    message,
    kind,
    clientId: client ? `cli_${client}` : null,
  });
  return {
    runs: [
      run(1, "aut_overdue", 6, "Notified account manager about “Review clinic landing pages”"),
      run(2, "aut_report", 20, "Requested client approval for Freight Quotes Search report"),
      run(
        3,
        "aut_revision",
        76,
        "Created revision task for “Patient Education Series: campaign plan”",
      ),
      run(4, "aut_signed", 96, "Opened onboarding for Brightwell Legal"),
      run(5, "aut_launch", 50, "Notified team: New Year Membership Drive launches soon"),
    ],
    activity: [
      event(
        1,
        2,
        "Omar Haddad",
        "moved “Set up trial sign-up tracking” to In progress",
        "task",
        "atlas",
      ),
      event(
        2,
        6,
        "Automation",
        "Overdue escalation: notified the account manager",
        "automation",
        null,
      ),
      event(
        3,
        20,
        "Priya Nair",
        "sent the Harbourline performance report for approval",
        "approval",
        "harbour",
      ),
      event(
        4,
        44,
        "Tom Whitfield",
        "sent “Membership drive: hero creative set” for approval",
        "approval",
        "atlas",
      ),
      event(
        5,
        76,
        "Dr. Layla Mansour",
        "requested revisions on the campaign plan",
        "approval",
        "meridian",
      ),
      event(6, 96, "Daniel Reyes", "signed Brightwell Legal", "client", "brightwell"),
      event(10, 24 * 2, "Priya Nair", "shared the spring menu ad copy", "approval", "verde"),
      event(11, 24 * 6, "Tom Whitfield", "paused Home Essentials Shopping", "campaign", "kestrel"),
      event(7, 24 * 8, "Priya Nair", "added a note on Cobalt Cycles", "client", "cobalt"),
      event(
        8,
        24 * 15,
        "Lena Fischer",
        "published new content for Fernway Travel",
        "campaign",
        "fernway",
      ),
      event(
        9,
        24 * 45,
        "Maya Okafor",
        "completed onboarding for Cobalt Cycles",
        "client",
        "cobalt",
      ),
    ],
    notifications: [
      {
        id: "ntf_1",
        at: ago(6),
        title: "Overdue: Review clinic landing pages",
        href: "/tasks?task=tsk_10",
        category: "overdue",
        read: false,
      },
      {
        id: "ntf_2",
        at: ago(20),
        title: "Awaiting Harbourline Logistics: performance report",
        href: "/approvals?item=apr_harbour_report",
        category: "approvals",
        read: false,
      },
      {
        id: "ntf_3",
        at: ago(50),
        title: "New Year Membership Drive launches soon",
        href: "/campaigns/cmp_atlas_meta",
        category: "launch",
        read: true,
      },
    ],
  };
}
