import { nowIso, type Ctx } from "../context";
import type { AppState, Approval, ApprovalStatus, ApprovalType } from "../types";
import { emit } from "./automations";
import { actorName, addActivity, notify, updateById } from "./log";

export interface ApprovalInput {
  clientId: string;
  campaignId: string | null;
  reportId?: string | null;
  title: string;
  type: ApprovalType;
  summary: string;
}

export function requestApproval(state: AppState, ctx: Ctx, input: ApprovalInput): AppState {
  const client = state.clients.find((item) => item.id === input.clientId);
  if (!client) return state;
  if (input.reportId && state.approvals.some((item) => item.reportId === input.reportId))
    return state;
  const at = nowIso(ctx);
  const approval: Approval = {
    ...input,
    reportId: input.reportId ?? null,
    id: ctx.id("apr"),
    submittedAt: at,
    managerId: client.accountManagerId,
    status: "Pending",
    comments: [],
    timeline: [{ id: ctx.id("his"), message: "Submitted for client approval", at }],
  };
  let next: AppState = { ...state, approvals: [approval, ...state.approvals] };
  if (input.reportId) {
    next = {
      ...next,
      reports: updateById(next.reports, input.reportId, (report) => ({
        ...report,
        status: "Pending approval",
      })),
    };
  }
  next = notify(next, ctx, {
    category: "approvals",
    title: `Awaiting ${client.company}: ${input.title}`,
    href: `/approvals?item=${approval.id}`,
  });
  return addActivity(next, ctx, {
    kind: "approval",
    clientId: client.id,
    message: `sent “${input.title}” for approval`,
  });
}

export function addApprovalComment(
  state: AppState,
  ctx: Ctx,
  approvalId: string,
  body: string,
): AppState {
  const comment = { id: ctx.id("cmt"), author: actorName(state), body, at: nowIso(ctx) };
  return {
    ...state,
    approvals: updateById(state.approvals, approvalId, (item) => ({
      ...item,
      comments: [...item.comments, comment],
    })),
  };
}

/** Simulates the client's decision. */
export function decideApproval(
  state: AppState,
  ctx: Ctx,
  approvalId: string,
  status: Exclude<ApprovalStatus, "Pending">,
  feedback = "",
): AppState {
  const approval = state.approvals.find((item) => item.id === approvalId);
  const client = state.clients.find((item) => item.id === approval?.clientId);
  if (!approval || !client || approval.status === status) return state;
  const at = nowIso(ctx);
  const verb = status === "Approved" ? "approved" : "requested revisions on";
  const comments = feedback.trim()
    ? [
        ...approval.comments,
        {
          id: ctx.id("cmt"),
          author: `${client.contact.name} (client, simulated)`,
          body: feedback.trim(),
          at,
        },
      ]
    : approval.comments;
  let next: AppState = {
    ...state,
    approvals: updateById(state.approvals, approvalId, (item) => ({
      ...item,
      status,
      comments,
      timeline: [
        { id: ctx.id("his"), message: `${client.contact.name} ${verb} this item (simulated)`, at },
        ...item.timeline,
      ],
    })),
  };
  if (approval.reportId)
    next = {
      ...next,
      reports: updateById(next.reports, approval.reportId, (report) => ({ ...report, status })),
    };
  next = addActivity(next, ctx, {
    kind: "approval",
    clientId: client.id,
    actor: client.contact.name,
    message: `${verb} “${approval.title}”`,
  });
  next = notify(next, ctx, {
    category: "approvals",
    title: `${client.company} ${verb} ${approval.title}`,
    href: `/approvals?item=${approval.id}`,
  });
  return status === "Revisions requested"
    ? emit(next, ctx, { type: "approval.revision_requested", approvalId })
    : next;
}

/** Puts a generated report in front of the client. Does nothing if it is already there. */
export function sendReport(state: AppState, ctx: Ctx, reportId: string): AppState {
  const report = state.reports.find((item) => item.id === reportId);
  const campaign = state.campaigns.find((item) => item.id === report?.campaignId);
  if (!report || !campaign || state.approvals.some((item) => item.reportId === reportId))
    return state;
  return requestApproval(state, ctx, {
    clientId: report.clientId,
    campaignId: campaign.id,
    reportId,
    type: "Report",
    title: `${campaign.name}: ${report.periodDays}-day performance report`,
    summary: report.summary,
  });
}
