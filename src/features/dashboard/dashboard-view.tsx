"use client";

import { CheckCircle2, Megaphone, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  Progress,
  SimulatedBadge,
  MetricStrip,
  StatusBadge,
  Timeline,
} from "@/components/shared/primitives";
import { JourneyPanel } from "@/components/shared/journey";
import { TrendChart } from "@/components/shared/trend-chart";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { billingTotals } from "@/domain/logic/billing";
import { spotlightClient } from "@/domain/logic/journey";
import {
  dashboardStats,
  isOverdue,
  onboardingProgress,
  openTasks,
  portfolioSeries,
  workloadOf,
} from "@/domain/logic/selectors";
import { useToday } from "@/hooks/use-today";
import { addDays, isJustNow } from "@/lib/date";
import { formatDue, formatMoney, formatShortDate, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useData } from "@/store/app-store";

const RANGES = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];

const viewAll = (href: string, label = "View all") => (
  <Link href={href} className="text-xs font-medium text-accent hover:underline">
    {label}
  </Link>
);

export function DashboardView() {
  const data = useData();
  const today = useToday();
  const [days, setDays] = useState(30);
  const stats = dashboardStats(data, today);
  const series = useMemo(
    () => portfolioSeries(data.campaigns, today, days),
    [data.campaigns, today, days],
  );
  const since = addDays(today, -days);
  const money = billingTotals(data.invoices, today);

  const clientName = (id: string) => data.clients.find((client) => client.id === id)?.company ?? "";
  const horizon = addDays(today, days);
  const deadlines = openTasks(data.tasks)
    .filter((task) => task.dueDate >= today && task.dueDate <= horizon)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const overdue = data.tasks
    .filter((task) => isOverdue(task, today))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const pending = data.approvals.filter((item) => item.status === "Pending");
  const onboarding = data.clients.filter((client) => client.status === "Onboarding");
  const spotlight = spotlightClient(data);
  const activity = data.activity.filter((event) => event.at.slice(0, 10) >= since);
  const automationName = (id: string) =>
    data.automations.find((item) => item.id === id)?.name ?? "";
  const user = data.team.find((member) => member.id === data.currentUserId);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name.split(" ")[0] ?? "there"}`}
        description={`Here is where ${data.settings.agency.name} stands today.`}
        actions={
          <>
            <Segmented label="Date range" options={RANGES} value={days} onChange={setDays} />
            <Button asChild variant="primary">
              <Link href="/clients?new=1">
                <Plus />
                New client
              </Link>
            </Button>
          </>
        }
      />

      <div className="stagger space-y-4">
        {spotlight && (
          <JourneyPanel clientId={spotlight.id} title={`Newest client: ${spotlight.company}`} />
        )}

        <MetricStrip
          items={[
            {
              label: "Total clients",
              value: stats.clients,
              detail: `${stats.onboarding} in onboarding`,
              href: "/clients",
            },
            {
              label: "Active campaigns",
              value: stats.activeCampaigns,
              detail: `${data.campaigns.length} campaigns in total`,
              href: "/campaigns",
            },
            {
              label: "Awaiting approval",
              value: stats.awaitingApproval,
              detail: "Waiting on clients",
              href: "/approvals",
            },
            {
              label: "Upcoming deadlines",
              value: stats.dueSoon,
              detail: "Due in the next 7 days",
              href: "/tasks",
            },
            {
              label: "Tasks overdue",
              value: stats.overdue,
              detail: stats.overdue ? "Needs attention" : "All on track",
              tone: stats.overdue ? "bad" : "neutral",
              href: "/tasks?view=overdue",
            },
          ]}
        />

        <MetricStrip
          items={[
            {
              label: "Waiting to be paid",
              value: money.outstanding,
              format: formatMoney,
              detail: "Sent invoices, simulated",
              href: "/billing",
            },
            {
              label: "Overdue",
              value: money.overdue,
              format: formatMoney,
              detail: money.overdue ? "Send a reminder" : "Nothing late",
              tone: money.overdue ? "bad" : "neutral",
              href: "/billing",
            },
            {
              label: "Collected in 30 days",
              value: money.collected,
              format: formatMoney,
              detail: "Paid invoices",
              href: "/billing",
            },
          ]}
        />

        <div className="grid gap-4 xl:grid-cols-3">
          <Card className="min-w-0 xl:col-span-2">
            <CardHeader
              title="Campaign performance"
              description={`All active campaigns, last ${days} days`}
              action={<SimulatedBadge />}
            />
            {series.length ? (
              <TrendChart series={series} height={260} />
            ) : (
              <EmptyState
                icon={Megaphone}
                title="No active campaigns"
                description="Set a campaign to Active to see its simulated performance here."
              />
            )}
          </Card>

          <Card className="min-w-0">
            <CardHeader title="Waiting on clients" action={viewAll("/approvals")} />
            {pending.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Nothing waiting"
                description="Every submitted item has had a decision."
              />
            ) : (
              <ul className="divide-y">
                {pending.slice(0, 5).map((item) => (
                  <li key={item.id} className={cn(isJustNow(item.submittedAt) && "animate-flash")}>
                    <Link
                      href={`/approvals?item=${item.id}`}
                      className="block px-4 py-3 transition-colors hover:bg-subtle/60"
                    >
                      <span className="block truncate text-[13px] font-medium">{item.title}</span>
                      <span className="block truncate text-xs text-faint">
                        {clientName(item.clientId)} · sent {timeAgo(item.submittedAt).toLowerCase()}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-3">
          <Card className="min-w-0">
            <CardHeader title="Deadlines and overdue" action={viewAll("/tasks")} />
            <ul className="divide-y">
              {[...overdue.slice(0, 3), ...deadlines.slice(0, 4)].map((task) => (
                <li key={task.id}>
                  <Link
                    href={`/tasks?task=${task.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-subtle/60"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium">{task.title}</span>
                      <span className="block truncate text-xs text-faint">
                        {clientName(task.clientId)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-xs",
                        isOverdue(task, today) ? "font-medium text-bad" : "text-muted",
                      )}
                    >
                      {formatDue(task.dueDate, today)}
                    </span>
                  </Link>
                </li>
              ))}
              {overdue.length + deadlines.length === 0 && (
                <li className="px-4 py-8 text-center text-[13px] text-muted">
                  No open deadlines in this range.
                </li>
              )}
            </ul>
          </Card>

          <Card className="min-w-0">
            <CardHeader
              title="Team workload"
              description="Open tasks against capacity"
              action={viewAll("/team")}
            />
            <ul className="space-y-3 px-4 py-3">
              {data.team.map((member) => {
                const load = workloadOf(data, member, today);
                return (
                  <li key={member.id}>
                    <div className="mb-1 flex justify-between gap-2 text-[13px]">
                      <span>{member.name}</span>
                      <span className="text-faint tabular-nums">
                        {load.open} of {member.capacity}
                      </span>
                    </div>
                    <Progress
                      value={load.load}
                      label={`${member.name} workload`}
                      tone={load.load > 100 ? "bad" : load.load > 75 ? "warn" : "accent"}
                    />
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="min-w-0">
            <CardHeader title="Client onboarding" action={viewAll("/onboarding")} />
            {onboarding.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No onboarding in progress"
                description="Sign a new client to start the guided workflow."
              />
            ) : (
              <ul className="divide-y">
                {onboarding.map((client) => {
                  const progress = onboardingProgress(data, client);
                  return (
                    <li key={client.id}>
                      <Link
                        href={`/onboarding/${client.id}`}
                        className="block px-4 py-3 transition-colors hover:bg-subtle/60"
                      >
                        <span className="mb-2 flex justify-between gap-2 text-[13px]">
                          <span className="truncate font-medium">{client.company}</span>
                          <span className="text-faint tabular-nums">{progress}%</span>
                        </span>
                        <Progress value={progress} label={`${client.company} onboarding`} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <Card data-tour="activity" className="min-w-0 xl:col-span-2">
            <CardHeader title="Recent activity" description={`Last ${days} days`} />
            <div className="p-4">
              {activity.length ? (
                <Timeline
                  items={activity.slice(0, 7).map((event) => ({
                    id: event.id,
                    fresh: isJustNow(event.at, 20),
                    title: (
                      <>
                        <span className="font-medium">{event.actor}</span> {event.message}
                      </>
                    ),
                    meta: [event.clientId ? clientName(event.clientId) : null, timeAgo(event.at)]
                      .filter(Boolean)
                      .join(" · "),
                  }))}
                />
              ) : (
                <p className="text-muted">No activity in this range.</p>
              )}
            </div>
          </Card>

          <Card className="min-w-0">
            <CardHeader title="Automation activity" action={viewAll("/automations")} />
            <ul className="divide-y">
              {data.runs
                .filter((run) => run.at.slice(0, 10) >= since)
                .slice(0, 4)
                .map((run) => (
                  <li key={run.id} className="px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-medium">
                        {automationName(run.automationId)}
                      </span>
                      <StatusBadge status={run.result} />
                    </div>
                    <p className="mt-0.5 text-xs text-faint">
                      {run.detail} · {formatShortDate(run.at)}
                    </p>
                  </li>
                ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
