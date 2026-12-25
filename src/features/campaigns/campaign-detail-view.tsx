"use client";

import { actions } from "@/store/actions";
import { toast } from "sonner";
import { ArrowLeft, BarChart3, Rocket, CheckSquare, Megaphone, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  Card,
  CardHeader,
  Details,
  EmptyState,
  MetricStrip,
  Person,
  SimulatedBadge,
  StatusBadge,
} from "@/components/shared/primitives";
import { JourneyPanel } from "@/components/shared/journey";
import { TrendChart } from "@/components/shared/trend-chart";
import { Button } from "@/components/ui/button";
import { simulateSeries, totals } from "@/domain/logic/metrics";
import { useToday } from "@/hooks/use-today";
import {
  formatCompact,
  formatDate,
  formatDue,
  formatMoney,
  formatMoneyExact,
  formatNumber,
} from "@/lib/format";
import { useData } from "@/store/app-store";
import { CampaignAssigneeSelect, CampaignStatusSelect } from "./campaign-controls";
import { CampaignDialog } from "./campaign-dialog";

export function CampaignDetailView({ id }: { id: string }) {
  const data = useData();
  const today = useToday();
  const [editing, setEditing] = useState(false);
  const campaign = data.campaigns.find((item) => item.id === id);
  if (!campaign)
    return (
      <EmptyState
        icon={Megaphone}
        title="Campaign not found"
        description="It may have been removed by a demo reset."
        action={
          <Button asChild>
            <Link href="/campaigns">Back to campaigns</Link>
          </Button>
        }
      />
    );

  const client = data.clients.find((item) => item.id === campaign.clientId);
  const tasks = data.tasks.filter((task) => task.campaignId === id);
  const live =
    campaign.status === "Active" || campaign.status === "Paused" || campaign.status === "Completed";
  const series = live ? simulateSeries(campaign, today, 30) : [];
  const result = totals(series);

  return (
    <>
      <Link
        href="/campaigns"
        className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Campaigns
      </Link>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{campaign.name}</h1>
            <StatusBadge status={campaign.status} />
          </div>
          <p className="text-muted">
            <Link href={`/clients/${campaign.clientId}`} className="hover:underline">
              {client?.company}
            </Link>{" "}
            · {campaign.type} · {campaign.platform}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CampaignStatusSelect campaign={campaign} className="w-36" />
          <CampaignAssigneeSelect campaign={campaign} className="w-44" />
          <Button onClick={() => setEditing(true)}>
            <Pencil />
            Edit
          </Button>
          {campaign.status !== "Active" && campaign.status !== "Completed" && (
            <Button
              data-tour="launch"
              variant="primary"
              onClick={() => {
                actions.launchCampaign(campaign.id);
                toast.success(`${campaign.name} is live (simulated)`);
              }}
            >
              <Rocket />
              {campaign.status === "Paused" ? "Resume campaign" : "Launch campaign"}
            </Button>
          )}
          <Button asChild variant={campaign.status === "Active" ? "primary" : "secondary"}>
            <Link href={`/reports?campaign=${campaign.id}`}>
              <BarChart3 />
              Reporting preview
            </Link>
          </Button>
        </div>
      </div>

      <JourneyPanel clientId={campaign.clientId} className="mb-4" />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {live && (
            <MetricStrip
              items={[
                { label: "Impressions", value: result.impressions, format: formatCompact },
                { label: "Clicks", value: result.clicks, format: formatNumber },
                { label: "Conversions", value: result.conversions, format: formatNumber },
                {
                  label: "Cost per result",
                  value: result.costPerResult,
                  format: formatMoneyExact,
                },
              ]}
            />
          )}
          <Card>
            <CardHeader
              title="Performance, last 30 days"
              action={
                <SimulatedBadge
                  label={
                    campaign.startDate > today
                      ? "Illustrative: before launch date"
                      : "Simulated data"
                  }
                />
              }
            />
            {live ? (
              <TrendChart series={series} />
            ) : (
              <EmptyState
                icon={BarChart3}
                title="No performance yet"
                description="Set the campaign to Active to preview simulated results."
              />
            )}
          </Card>
          <Card>
            <CardHeader
              title="Tasks"
              description={`${tasks.filter((t) => t.status === "Done").length} of ${tasks.length} done`}
              action={
                <Link
                  href={`/tasks?campaign=${id}`}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Open in tasks
                </Link>
              }
            />
            {tasks.length === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title="No tasks yet"
                description="Create tasks for this campaign from the Tasks screen."
              />
            ) : (
              <ul className="divide-y">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={`/tasks?task=${task.id}`}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 hover:bg-subtle/60"
                    >
                      <span className="min-w-0 flex-1 basis-48 text-[13px] font-medium">
                        {task.title}
                      </span>
                      <span className="text-xs text-faint">{formatDue(task.dueDate, today)}</span>
                      <span className="w-40 text-[13px]">
                        <Person name={data.team.find((m) => m.id === task.assigneeId)?.name} />
                      </span>
                      <StatusBadge status={task.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title="Overview" />
            <div className="p-4">
              <Details
                items={[
                  ["Monthly budget", formatMoney(campaign.budget)],
                  ["Start date", formatDate(campaign.startDate)],
                  ["End date", formatDate(campaign.endDate)],
                  [
                    "Team member",
                    <Person
                      key="p"
                      name={data.team.find((m) => m.id === campaign.assigneeId)?.name}
                    />,
                  ],
                ]}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Objectives" />
            <ul className="space-y-2 p-4">
              {campaign.objectives.map((objective) => (
                <li key={objective} className="text-[13px]">
                  {objective}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <CampaignDialog open={editing} onOpenChange={setEditing} campaign={campaign} />
    </>
  );
}
