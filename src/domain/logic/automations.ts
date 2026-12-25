/** A small in-memory automation engine. Enabled workflows change demo state; nothing leaves the browser. */
import { addDays, daysBetween } from "@/lib/date";
import { nowIso, todayKey, type Ctx } from "../context";
import type { AppState, TriggerType } from "../types";
import { requestApproval } from "./approvals";
import { addActivity, notify, updateById } from "./log";
import { buildTask, planTasks } from "./tasks";

export type AutomationEvent =
  | { type: "client.signed"; clientId: string }
  | { type: "onboarding.completed"; campaignId: string }
  | { type: "campaign.scheduled"; campaignId: string }
  | { type: "report.generated"; reportId: string }
  | { type: "approval.revision_requested"; approvalId: string }
  | { type: "task.overdue"; taskId: string };

interface Outcome {
  state: AppState;
  detail: string | null;
}

const none = (state: AppState): Outcome => ({ state, detail: null });

export function startOnboarding(state: AppState, ctx: Ctx, clientId: string): AppState {
  const client = state.clients.find((item) => item.id === clientId);
  if (!client || state.onboardings.some((item) => item.clientId === clientId)) return state;
  const { name, role, email, phone } = client.contact;
  return {
    ...state,
    onboardings: [
      ...state.onboardings,
      {
        clientId,
        step: 0,
        completedSections: [],
        brief: null,
        completedAt: null,
        updatedAt: nowIso(ctx),
        data: {
          company: {
            name: client.company,
            industry: client.industry,
            website: client.website,
            location: client.location,
            contactName: name,
            contactRole: role,
            contactEmail: email,
            contactPhone: phone,
          },
          goals: { primary: [], successLooksLike: "" },
          services: { selected: client.services, monthlyRetainer: client.monthlyRetainer },
          audience: { description: "", locations: "", ageRange: "25-44", painPoints: "" },
          assets: { received: [], toneOfVoice: "" },
          accounts: { handles: "", adAccountRefs: "", accessConfirmed: false },
          campaign: {
            name: "",
            type: client.services[0] ?? "Meta Ads",
            objective: "",
            budget: 3000,
            launchDate: addDays(todayKey(ctx), 14),
          },
          team: { accountManagerId: client.accountManagerId ?? "" },
        },
      },
    ],
  };
}

function handle(state: AppState, ctx: Ctx, event: AutomationEvent): Outcome {
  switch (event.type) {
    case "client.signed": {
      const client = state.clients.find((item) => item.id === event.clientId);
      if (!client) return none(state);
      let next = startOnboarding(state, ctx, client.id);
      if (next === state) return none(state);
      next = notify(next, ctx, {
        category: "onboarding",
        title: `Onboarding opened for ${client.company}`,
        href: `/onboarding/${client.id}`,
      });
      return { state: next, detail: `Opened onboarding for ${client.company}` };
    }
    case "onboarding.completed": {
      const campaign = state.campaigns.find((item) => item.id === event.campaignId);
      if (!campaign || state.tasks.some((task) => task.campaignId === campaign.id))
        return none(state);
      const tasks = planTasks(state, ctx, campaign);
      return {
        state: { ...state, tasks: [...tasks, ...state.tasks] },
        detail: `Created ${tasks.length} tasks for ${campaign.name}`,
      };
    }
    case "campaign.scheduled": {
      const campaign = state.campaigns.find((item) => item.id === event.campaignId);
      if (!campaign) return none(state);
      const days = daysBetween(todayKey(ctx), campaign.startDate);
      const when = days > 0 ? `launches in ${days} days` : "is ready to launch";
      const next = notify(state, ctx, {
        category: "launch",
        title: `${campaign.name} ${when}`,
        href: `/campaigns/${campaign.id}`,
      });
      return {
        state: next,
        detail:
          next === state
            ? `Launch notice for ${campaign.name} muted in settings`
            : `Notified team: ${campaign.name} ${when}`,
      };
    }
    case "report.generated": {
      const report = state.reports.find((item) => item.id === event.reportId);
      const campaign = state.campaigns.find((item) => item.id === report?.campaignId);
      if (!report || !campaign) return none(state);
      const next = requestApproval(state, ctx, {
        clientId: report.clientId,
        campaignId: campaign.id,
        reportId: report.id,
        type: "Report",
        title: `${campaign.name}: ${report.periodDays}-day performance report`,
        summary: report.summary,
      });
      return next === state
        ? none(state)
        : { state: next, detail: `Requested client approval for ${campaign.name} report` };
    }
    case "approval.revision_requested": {
      const approval = state.approvals.find((item) => item.id === event.approvalId);
      if (!approval) return none(state);
      const task = buildTask(
        ctx,
        {
          title: `Revise: ${approval.title}`,
          description: approval.comments.at(-1)?.body ?? "Client requested changes.",
          clientId: approval.clientId,
          campaignId: approval.campaignId,
          assigneeId: approval.managerId,
          priority: "High",
          status: "To do",
          dueDate: addDays(todayKey(ctx), state.settings.workflow.taskLeadDays + 1),
        },
        "Created from client revision request",
      );
      return {
        state: { ...state, tasks: [task, ...state.tasks] },
        detail: `Created revision task for “${approval.title}”`,
      };
    }
    case "task.overdue": {
      const task = state.tasks.find((item) => item.id === event.taskId);
      if (!task) return none(state);
      const next = notify(state, ctx, {
        category: "overdue",
        title: `Overdue: ${task.title}`,
        href: `/tasks?task=${task.id}`,
      });
      return {
        state: next,
        detail:
          next === state
            ? `Overdue alert muted in settings`
            : `Notified account manager about “${task.title}”`,
      };
    }
  }
}

function record(
  state: AppState,
  ctx: Ctx,
  automationId: string,
  detail: string | null,
  manual: boolean,
): AppState {
  const run = {
    id: ctx.id("run"),
    automationId,
    at: nowIso(ctx),
    manual,
    result: detail ? ("Success" as const) : ("No action needed" as const),
    detail: detail ?? "Nothing matched the trigger",
  };
  return { ...state, runs: [run, ...state.runs].slice(0, 200) };
}

export function emit(state: AppState, ctx: Ctx, event: AutomationEvent, manual = false): AppState {
  let next = state;
  for (const automation of state.automations) {
    if (automation.trigger !== event.type || (!automation.enabled && !manual)) continue;
    const outcome = handle(next, ctx, event);
    next = record(outcome.state, ctx, automation.id, outcome.detail, manual);
    if (outcome.detail) {
      next = addActivity(next, ctx, {
        kind: "automation",
        actor: "Automation",
        clientId: null,
        message: `${automation.name}: ${outcome.detail}`,
      });
    }
  }
  return next;
}

/** Finds the record a manual run should act on, so "Run now" does real work against demo data. */
function findTarget(state: AppState, ctx: Ctx, trigger: TriggerType): AutomationEvent | null {
  const today = todayKey(ctx);
  switch (trigger) {
    case "client.signed": {
      const client = state.clients.find(
        (c) => c.status === "Onboarding" && !state.onboardings.some((o) => o.clientId === c.id),
      );
      return client ? { type: trigger, clientId: client.id } : null;
    }
    case "onboarding.completed": {
      const campaign = state.campaigns.find(
        (c) => c.status === "Planning" && !state.tasks.some((t) => t.campaignId === c.id),
      );
      return campaign ? { type: trigger, campaignId: campaign.id } : null;
    }
    case "campaign.scheduled": {
      const campaign = state.campaigns
        .filter((c) => c.status === "Scheduled")
        .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
      return campaign ? { type: trigger, campaignId: campaign.id } : null;
    }
    case "report.generated": {
      const report = state.reports.find(
        (r) => r.status === "Draft" && !state.approvals.some((a) => a.reportId === r.id),
      );
      return report ? { type: trigger, reportId: report.id } : null;
    }
    case "approval.revision_requested": {
      const approval = state.approvals.find(
        (a) =>
          a.status === "Revisions requested" &&
          !state.tasks.some((t) => t.title === `Revise: ${a.title}`),
      );
      return approval ? { type: trigger, approvalId: approval.id } : null;
    }
    case "task.overdue": {
      const task = state.tasks
        .filter((t) => t.status !== "Done" && t.dueDate < today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
      return task ? { type: trigger, taskId: task.id } : null;
    }
  }
}

export function runAutomation(state: AppState, ctx: Ctx, automationId: string): AppState {
  const automation = state.automations.find((item) => item.id === automationId);
  if (!automation) return state;
  const event = findTarget(state, ctx, automation.trigger);
  if (!event) return record(state, ctx, automationId, null, true);
  return emit({ ...state }, ctx, event, true);
}

export function toggleAutomation(
  state: AppState,
  ctx: Ctx,
  automationId: string,
  enabled: boolean,
): AppState {
  const automations = updateById(state.automations, automationId, (item) => ({ ...item, enabled }));
  const name = automations.find((item) => item.id === automationId)?.name;
  return addActivity({ ...state, automations }, ctx, {
    kind: "automation",
    clientId: null,
    message: `${enabled ? "enabled" : "disabled"} the “${name}” automation`,
  });
}
