import { addDays } from "@/lib/date";
import { nowIso, todayKey, type Ctx } from "../context";
import type { AppState, Campaign, Priority, ServiceType, Task } from "../types";
import { actorName, addActivity, updateById } from "./log";

export interface TaskInput {
  title: string;
  description: string;
  clientId: string;
  campaignId: string | null;
  assigneeId: string | null;
  priority: Priority;
  status: Task["status"];
  dueDate: string;
}

export function buildTask(ctx: Ctx, input: TaskInput, origin = "Task created"): Task {
  const at = nowIso(ctx);
  return {
    ...input,
    id: ctx.id("tsk"),
    createdAt: at,
    history: [{ id: ctx.id("his"), message: origin, at }],
  };
}

const SPECIALIST_TASK: Record<ServiceType, string> = {
  "Google Ads": "Build keyword plan and ad group structure",
  "Meta Ads": "Draft audience sets and creative matrix",
  SEO: "Run technical audit and keyword research",
  "Social Media": "Draft first-month content calendar",
  "Email Marketing": "Map lifecycle journeys and list segments",
};

/** Initial delivery plan for a newly onboarded campaign. */
export function planTasks(state: AppState, ctx: Ctx, campaign: Campaign): Task[] {
  const lead = state.settings.workflow.taskLeadDays;
  const today = todayKey(ctx);
  const base = state.settings.workflow.defaultPriority;
  const templates: Array<{
    title: string;
    description: string;
    priority: Priority;
    offset: number;
  }> = [
    {
      title: "Hold kick-off call",
      description: "Confirm goals, approvers and ways of working using the onboarding brief.",
      priority: "High",
      offset: 0,
    },
    {
      title: "Verify tracking and account access",
      description: "Confirm analytics, conversion tracking and platform access before launch.",
      priority: "High",
      offset: 2,
    },
    {
      title: SPECIALIST_TASK[campaign.type],
      description: `Core ${campaign.type} setup for ${campaign.name}.`,
      priority: base,
      offset: 4,
    },
    {
      title: "Prepare campaign plan for client approval",
      description: "Summarise channels, budget split, timeline and success measures.",
      priority: base,
      offset: 6,
    },
    {
      title: "Set up reporting template",
      description: "Agree the metrics and reporting cadence for this client.",
      priority: "Low",
      offset: 9,
    },
  ];
  return templates.map((template) =>
    buildTask(
      ctx,
      {
        title: template.title,
        description: template.description,
        clientId: campaign.clientId,
        campaignId: campaign.id,
        assigneeId: null,
        priority: template.priority,
        status: "To do",
        dueDate: addDays(today, lead + template.offset),
      },
      "Created from onboarding plan",
    ),
  );
}

export function createTask(state: AppState, ctx: Ctx, input: TaskInput): AppState {
  const task = buildTask(ctx, input);
  return addActivity({ ...state, tasks: [task, ...state.tasks] }, ctx, {
    kind: "task",
    clientId: task.clientId,
    message: `created task “${task.title}”`,
  });
}

function describeChanges(state: AppState, before: Task, after: Task): string[] {
  const name = (id: string | null) => state.team.find((m) => m.id === id)?.name ?? "Unassigned";
  const changes: string[] = [];
  if (before.status !== after.status) changes.push(`Status changed to ${after.status}`);
  if (before.assigneeId !== after.assigneeId) changes.push(`Assigned to ${name(after.assigneeId)}`);
  if (before.dueDate !== after.dueDate) changes.push(`Due date moved to ${after.dueDate}`);
  if (before.priority !== after.priority) changes.push(`Priority set to ${after.priority}`);
  if (before.title !== after.title || before.description !== after.description)
    changes.push("Details edited");
  if (before.campaignId !== after.campaignId || before.clientId !== after.clientId)
    changes.push("Moved to another campaign");
  return changes;
}

export function updateTask(
  state: AppState,
  ctx: Ctx,
  taskId: string,
  patch: Partial<TaskInput>,
): AppState {
  const before = state.tasks.find((task) => task.id === taskId);
  if (!before) return state;
  const changes = describeChanges(state, before, { ...before, ...patch });
  if (changes.length === 0) return state;
  const at = nowIso(ctx);
  const history = changes.map((change) => ({
    id: ctx.id("his"),
    message: `${change} by ${actorName(state)}`,
    at,
  }));
  const tasks = updateById(state.tasks, taskId, (task) => ({
    ...task,
    ...patch,
    history: [...history, ...task.history],
  }));
  return addActivity({ ...state, tasks }, ctx, {
    kind: "task",
    clientId: before.clientId,
    message: `updated “${patch.title ?? before.title}”: ${changes.join(", ").toLowerCase()}`,
  });
}

/** Gives each unassigned open task to whoever has the most spare capacity and is not on leave. */
export function balanceAssignments(state: AppState, ctx: Ctx, taskIds: string[]): AppState {
  const wanted = new Set(taskIds);
  const load = new Map(
    state.team
      .filter((member) => member.status !== "On leave")
      .map((member) => [
        member.id,
        {
          open: state.tasks.filter((t) => t.status !== "Done" && t.assigneeId === member.id).length,
          capacity: Math.max(1, member.capacity),
        },
      ]),
  );
  let next = state;
  for (const task of state.tasks) {
    if (!wanted.has(task.id) || task.assigneeId || task.status === "Done") continue;
    let best: [string, { open: number; capacity: number }] | null = null;
    for (const entry of load) {
      if (!best || (entry[1].open + 1) / entry[1].capacity < (best[1].open + 1) / best[1].capacity)
        best = entry;
    }
    if (!best) break;
    best[1].open += 1;
    next = updateTask(next, ctx, task.id, { assigneeId: best[0] });
  }
  return next;
}
