import { describe, expect, it } from "vitest";
import { decideApproval, requestApproval } from "@/domain/logic/approvals";
import { runAutomation, toggleAutomation } from "@/domain/logic/automations";
import { setCampaignStatus } from "@/domain/logic/campaigns";
import { generateReport } from "@/domain/logic/reports";
import { updateTask } from "@/domain/logic/tasks";
import { seed, testCtx } from "./helpers";

describe("reports and approvals", () => {
  it("requests approval automatically when a report is generated", () => {
    const { state, reportId } = generateReport(seed(), testCtx(), "cmp_verde_meta", 30);
    expect(state.reports.find((r) => r.id === reportId)?.status).toBe("Pending approval");
    expect(state.approvals[0]?.reportId).toBe(reportId);
  });

  it("keeps the report as a draft when that automation is disabled", () => {
    const ctx = testCtx();
    const { state, reportId } = generateReport(
      toggleAutomation(seed(), ctx, "aut_report", false),
      ctx,
      "cmp_verde_meta",
      7,
    );
    expect(state.reports.find((r) => r.id === reportId)?.status).toBe("Draft");
    expect(state.approvals.some((a) => a.reportId === reportId)).toBe(false);
  });

  it("does not submit the same report twice", () => {
    const ctx = testCtx();
    const { state, reportId } = generateReport(seed(), ctx, "cmp_verde_meta", 30);
    const again = requestApproval(state, ctx, {
      clientId: "cli_verde",
      campaignId: null,
      reportId,
      title: "Again",
      type: "Report",
      summary: "Duplicate submission",
    });
    expect(again).toBe(state);
  });

  it("creates a revision task and syncs the report when the client asks for changes", () => {
    const next = decideApproval(
      seed(),
      testCtx(),
      "apr_harbour_report",
      "Revisions requested",
      "Add a channel split",
    );
    expect(next.reports.find((r) => r.id === "rep_harbour")?.status).toBe("Revisions requested");
    expect(next.tasks[0]).toMatchObject({
      title: "Revise: Freight Quotes Search: 30-day performance report",
      priority: "High",
      assigneeId: "tm_priya",
      description: "Add a channel split",
    });
  });

  it("records an approval without creating a task", () => {
    const state = seed();
    const next = decideApproval(state, testCtx(), "apr_atlas_creative", "Approved");
    expect(next.tasks).toHaveLength(state.tasks.length);
    expect(next.approvals.find((a) => a.id === "apr_atlas_creative")?.status).toBe("Approved");
  });
});

describe("automations", () => {
  it("notifies when a campaign is scheduled", () => {
    const next = setCampaignStatus(seed(), testCtx(), "cmp_meridian_social", "Scheduled");
    expect(next.notifications[0]?.title).toContain("Patient Education Series launches in 12 days");
    expect(next.runs[0]?.automationId).toBe("aut_launch");
  });

  it("respects muted notification settings", () => {
    const state = seed();
    state.settings.notifications.overdue = false;
    const next = runAutomation(state, testCtx(), "aut_overdue");
    expect(next.notifications).toHaveLength(state.notifications.length);
    expect(next.runs[0]?.detail).toContain("muted");
  });

  it("logs a run even when nothing matches", () => {
    const next = runAutomation(seed(), testCtx(), "aut_tasks");
    expect(next.runs[0]).toMatchObject({ automationId: "aut_tasks", manual: true });
  });
});

describe("tasks", () => {
  it("records history for changes and ignores no-op updates", () => {
    const state = seed();
    const ctx = testCtx();
    expect(updateTask(state, ctx, "tsk_1", { priority: "High" })).toBe(state);
    const next = updateTask(state, ctx, "tsk_1", { status: "Done" });
    expect(next.tasks.find((t) => t.id === "tsk_1")?.history[0]?.message).toContain(
      "Status changed to Done",
    );
  });
});
