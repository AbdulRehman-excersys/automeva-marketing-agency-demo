import { formatMoney, formatMoneyExact, formatNumber } from "@/lib/format";
import { nowIso, todayKey, type Ctx } from "../context";
import type { AppState, Campaign, Report, ReportStatus } from "../types";
import { emit } from "./automations";
import { halfOverHalf, simulateSeries, totals } from "./metrics";
import { addActivity, updateById } from "./log";

const percent = (value: number) => `${Math.abs(value * 100).toFixed(1)}%`;

/** Template-based narrative standing in for an LLM. Every statement is derived from the simulated series. */
export function writeNarrative(state: AppState, campaign: Campaign, series: Report["series"]) {
  const result = totals(series);
  const trend = halfOverHalf(series, "conversions");
  const clickTrend = halfOverHalf(series, "clicks");
  const planned = (campaign.budget / 30) * series.length;
  const pacing = planned ? result.spend / planned : 0;
  // Anything that would round to 0.0% is level, not a rise or a fall.
  const flat = Math.abs(trend) < 0.0005;
  const movement = flat ? "level" : `${trend > 0 ? "up" : "down"} ${percent(trend)}`;

  const headline = `${campaign.name} recorded ${formatNumber(result.conversions)} conversions from ${formatNumber(result.clicks)} clicks over ${series.length} days, at ${formatMoneyExact(result.costPerResult)} per result.`;
  const detail = ` Conversions were ${movement} in the second half of the period compared with the first, and spend reached ${formatMoney(result.spend)} against a pro-rata budget of ${formatMoney(planned)}.`;
  const summary = state.settings.assistant.detail === "Detailed" ? headline + detail : headline;

  const highlights = [
    `${formatNumber(result.impressions)} impressions with a ${(result.ctr * 100).toFixed(2)}% click-through rate.`,
    `Average cost per result of ${formatMoneyExact(result.costPerResult)}.`,
    ...(trend > 0 && !flat ? [`Conversions improved ${percent(trend)} half over half.`] : []),
  ];
  const concerns = [
    ...(trend < -0.03 ? [`Conversions fell ${percent(trend)} half over half.`] : []),
    ...(clickTrend < -0.03
      ? [`Click volume softened ${percent(clickTrend)}; creative may be tiring.`]
      : []),
    ...(pacing > 1.05 ? [`Spend is pacing ${percent(pacing - 1)} above plan.`] : []),
    ...(pacing < 0.95 ? [`Spend is pacing ${percent(1 - pacing)} below plan.`] : []),
  ];
  const nextSteps = state.settings.assistant.includeRecommendations
    ? [
        trend < 0
          ? "Refresh the two weakest creatives and retest headlines."
          : "Shift a small share of budget towards the best-performing segment.",
        "Review search terms, placements and audience overlap for wasted spend.",
        "Confirm next period's targets with the client before the monthly call.",
      ]
    : [];
  return {
    summary,
    highlights,
    concerns: concerns.length ? concerns : ["No material issues in this simulated period."],
    nextSteps,
  };
}

export function generateReport(
  state: AppState,
  ctx: Ctx,
  campaignId: string,
  periodDays: number,
): { state: AppState; reportId: string | null } {
  const campaign = state.campaigns.find((item) => item.id === campaignId);
  if (!campaign) return { state, reportId: null };
  const end = todayKey(ctx);
  const series = simulateSeries(campaign, end, periodDays);
  const report: Report = {
    id: ctx.id("rep"),
    clientId: campaign.clientId,
    campaignId,
    periodDays,
    periodStart: series[0]?.date ?? end,
    periodEnd: end,
    createdAt: nowIso(ctx),
    status: "Draft",
    series,
    ...writeNarrative(state, campaign, series),
  };
  let next: AppState = { ...state, reports: [report, ...state.reports] };
  next = addActivity(next, ctx, {
    kind: "report",
    clientId: campaign.clientId,
    message: `generated a ${periodDays}-day report for ${campaign.name}`,
  });
  next = emit(next, ctx, { type: "report.generated", reportId: report.id });
  return { state: next, reportId: report.id };
}

const APPROVAL_FOR_REPORT = {
  "Pending approval": "Pending",
  Approved: "Approved",
  "Revisions requested": "Revisions requested",
} as const;

/** Keeps the report and any linked approval request in step. */
export function setReportStatus(
  state: AppState,
  ctx: Ctx,
  reportId: string,
  status: Exclude<ReportStatus, "Draft">,
): AppState {
  const report = state.reports.find((item) => item.id === reportId);
  if (!report || report.status === status) return state;
  const at = nowIso(ctx);
  const approvals = state.approvals.map((approval) =>
    approval.reportId === reportId
      ? {
          ...approval,
          status: APPROVAL_FOR_REPORT[status],
          timeline: [
            { id: ctx.id("his"), message: `Marked ${status.toLowerCase()} from the report`, at },
            ...approval.timeline,
          ],
        }
      : approval,
  );
  const next = {
    ...state,
    approvals,
    reports: updateById(state.reports, reportId, (item) => ({ ...item, status })),
  };
  return addActivity(next, ctx, {
    kind: "report",
    clientId: report.clientId,
    message: `marked a report as ${status.toLowerCase()}`,
  });
}
