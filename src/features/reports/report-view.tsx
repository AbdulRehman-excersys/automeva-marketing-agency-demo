"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Badge,
  Card,
  CardHeader,
  EmptyState,
  MetricStrip,
  Progress,
  SimulatedBadge,
  StatusBadge,
} from "@/components/shared/primitives";
import { JourneyPanel } from "@/components/shared/journey";
import { TrendChart } from "@/components/shared/trend-chart";
import { Button } from "@/components/ui/button";
import { totals } from "@/domain/logic/metrics";
import { isJustNow } from "@/lib/date";
import { formatDate, formatMoney, formatMoneyExact, formatNumber } from "@/lib/format";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

function Points({
  title,
  items,
  icon: Icon,
  tone,
}: {
  title: string;
  items: string[];
  icon: typeof Sparkles;
  tone: string;
}) {
  return (
    <Card>
      <CardHeader title={title} />
      <ul className="space-y-3 p-4">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-[13px]">
            <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${tone}`} />
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function ReportView({ id }: { id: string }) {
  const data = useData();
  const report = data.reports.find((item) => item.id === id);
  const campaign = data.campaigns.find((item) => item.id === report?.campaignId);
  if (!report || !campaign)
    return (
      <EmptyState
        icon={BarChart3}
        title="Report not found"
        description="It may have been removed by a demo reset."
        action={
          <Button asChild>
            <Link href="/reports">Back to reporting</Link>
          </Button>
        }
      />
    );

  const client = data.clients.find((item) => item.id === report.clientId);
  const approval = data.approvals.find((item) => item.reportId === id);
  const result = totals(report.series);
  const planned = (campaign.budget / 30) * report.periodDays;
  const mark = (status: "Approved" | "Pending approval") => {
    actions.setReportStatus(id, status);
    toast.success(`Report marked ${status.toLowerCase()}`);
  };
  const send = () => {
    actions.sendReport(id);
    toast.success("Sent to the Approval Center");
  };

  return (
    <>
      <Link
        href="/reports"
        className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Reporting
      </Link>
      <Card className="mb-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[13px] text-faint">
              {data.settings.agency.name} · Performance report
            </p>
            <h1 className="text-2xl font-semibold tracking-[-0.02em]">{client?.company}</h1>
            <p className="text-muted">
              {campaign.name} · {formatDate(report.periodStart)} – {formatDate(report.periodEnd)}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <StatusBadge status={report.status} />
              <SimulatedBadge label="Simulated metrics, not from any ad platform" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {approval ? (
              <Button asChild>
                <Link href={`/approvals?item=${approval.id}`}>
                  Open in approvals
                  <ArrowRight />
                </Link>
              </Button>
            ) : (
              <Button data-tour="send-approval" variant="primary" onClick={send}>
                <Send />
                Send for approval
              </Button>
            )}
            <Button
              onClick={() => mark("Pending approval")}
              disabled={report.status === "Pending approval"}
            >
              <Clock />
              Mark pending
            </Button>
            <Button
              variant="primary"
              onClick={() => mark("Approved")}
              disabled={report.status === "Approved"}
            >
              <CheckCircle2 />
              Mark approved
            </Button>
          </div>
        </div>
      </Card>

      {isJustNow(report.createdAt, 15) && (
        <p
          role="status"
          className="mb-4 flex animate-rise items-center gap-2 rounded-lg bg-good-soft px-3 py-2.5 text-[13px] font-medium text-good"
        >
          <CheckCircle2 aria-hidden className="size-4" />
          Report ready. Review it, then send it to the client for approval.
        </p>
      )}

      {campaign.startDate > report.periodStart && (
        <p className="mb-4 rounded-lg bg-warn-soft px-3 py-2.5 text-[13px] text-warn">
          Illustrative preview: this period starts before the campaign launch date (
          {formatDate(campaign.startDate)}), so the figures only show how a report will look.
        </p>
      )}

      <Card className="mb-4 border-ai/25 bg-ai-soft/40 p-5">
        <Badge tone="ai">
          <Sparkles className="size-3" />
          AI-generated summary (simulated)
        </Badge>
        <p className="mt-2 max-w-3xl text-base leading-relaxed">{report.summary}</p>
      </Card>

      <MetricStrip
        className="mb-4"
        items={[
          { label: "Impressions", value: result.impressions, format: formatNumber },
          { label: "Clicks", value: result.clicks, format: formatNumber },
          { label: "Conversions", value: result.conversions, format: formatNumber },
          { label: "Cost per result", value: result.costPerResult, format: formatMoneyExact },
        ]}
      />

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader title="Performance trends" />
          <TrendChart series={report.series} />
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader title="Budget overview" />
            <div className="p-4">
              <p className="text-2xl font-semibold tabular-nums">{formatMoney(result.spend)}</p>
              <p className="mb-3 text-xs text-faint">
                spent of {formatMoney(planned)} planned for the period
              </p>
              <Progress
                value={(result.spend / planned) * 100}
                label="Budget used"
                tone={result.spend > planned * 1.05 ? "warn" : "accent"}
              />
              <p className="mt-2 text-xs text-muted">
                Monthly budget: {formatMoney(campaign.budget)}
              </p>
            </div>
          </Card>
          <Card>
            <CardHeader title="Campaign objectives" />
            <ul className="space-y-2 p-4">
              {campaign.objectives.map((o) => (
                <li key={o} className="text-[13px]">
                  {o}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Points
          title="Campaign highlights"
          items={report.highlights}
          icon={TrendingUp}
          tone="text-good"
        />
        <Points
          title="Areas needing attention"
          items={report.concerns}
          icon={AlertTriangle}
          tone="text-warn"
        />
        {report.nextSteps.length ? (
          <Points
            title="Suggested next steps"
            items={report.nextSteps}
            icon={ArrowRight}
            tone="text-ai"
          />
        ) : (
          <Card>
            <CardHeader title="Suggested next steps" />
            <p className="p-4 text-[13px] text-muted">
              Recommendations are switched off in Settings, under AI assistant.
            </p>
          </Card>
        )}
      </div>
      <JourneyPanel clientId={report.clientId} className="mt-4" />
    </>
  );
}
