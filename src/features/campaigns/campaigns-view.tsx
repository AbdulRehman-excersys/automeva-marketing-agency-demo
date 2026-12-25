"use client";

import { Megaphone, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DataTable, Toolbar, type Column } from "@/components/shared/data-table";
import { Card, EmptyState, PageHeader, SimulatedBadge } from "@/components/shared/primitives";
import { FilterSelect, SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { simulateSeries, totals } from "@/domain/logic/metrics";
import { CAMPAIGN_STATUSES, SERVICES, type Campaign } from "@/domain/types";
import { useToday } from "@/hooks/use-today";
import { formatMoney, formatMoneyExact, formatNumber, formatShortDate } from "@/lib/format";
import { useData } from "@/store/app-store";
import { CampaignAssigneeSelect, CampaignStatusSelect } from "./campaign-controls";
import { CampaignDialog } from "./campaign-dialog";

const NO_FILTERS = { query: "", status: "", type: "", client: "" };

export function CampaignsView() {
  const data = useData();
  const today = useToday();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [creating, setCreating] = useState(false);
  const set = (key: keyof typeof NO_FILTERS) => (value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const clientName = (campaign: Campaign) =>
    data.clients.find((c) => c.id === campaign.clientId)?.company ?? "";

  const rows = data.campaigns.filter(
    (c) =>
      `${c.name} ${clientName(c)} ${c.platform}`
        .toLowerCase()
        .includes(filters.query.trim().toLowerCase()) &&
      (!filters.status || c.status === filters.status) &&
      (!filters.type || c.type === filters.type) &&
      (!filters.client || c.clientId === filters.client),
  );

  const hasResults = (c: Campaign) =>
    c.status === "Active" || c.status === "Paused" || c.status === "Completed";

  const columns: Column<Campaign>[] = [
    {
      key: "name",
      header: "Campaign",
      sortValue: (c) => c.name,
      cell: (c) => (
        <Link href={`/campaigns/${c.id}`} className="block min-w-40 hover:underline">
          <span className="block font-medium">{c.name}</span>
          <span className="text-xs text-faint">{clientName(c)}</span>
        </Link>
      ),
    },
    {
      key: "type",
      header: "Channel",
      sortValue: (c) => c.type,
      cell: (c) => (
        <span className="whitespace-nowrap">
          {c.type}
          <span className="block text-xs text-faint">{c.platform}</span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (c) => c.status,
      cell: (c) => <CampaignStatusSelect campaign={c} className="w-32" />,
    },
    {
      key: "budget",
      header: "Budget and dates",
      sortValue: (c) => c.budget,
      cell: (c) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatMoney(c.budget)} / month
          <span className="block text-xs text-faint">
            {formatShortDate(c.startDate)} – {formatShortDate(c.endDate)}
          </span>
        </span>
      ),
    },
    {
      key: "assignee",
      header: "Team member",
      sortValue: (c) => data.team.find((m) => m.id === c.assigneeId)?.name ?? "",
      cell: (c) => <CampaignAssigneeSelect campaign={c} className="w-36" />,
    },
    {
      key: "performance",
      header: "Last 30 days",
      cell: (c) => {
        if (!hasResults(c)) return <span className="text-xs text-faint">Not live yet</span>;
        const result = totals(simulateSeries(c, today, 30));
        return (
          <span className="whitespace-nowrap tabular-nums">
            {formatNumber(result.conversions)} conv.
            <span className="block text-xs text-faint">
              {formatMoneyExact(result.costPerResult)} per result
            </span>
          </span>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader
        title="Campaigns"
        description={`${rows.length} of ${data.campaigns.length} campaigns`}
        actions={
          <>
            <SimulatedBadge label="Performance is simulated" />
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Plus />
              New campaign
            </Button>
          </>
        }
      />
      <Card className="overflow-hidden">
        <Toolbar>
          <SearchInput
            value={filters.query}
            onChange={set("query")}
            placeholder="Search campaigns"
          />
          <FilterSelect
            label="Status"
            value={filters.status}
            onChange={set("status")}
            options={[...CAMPAIGN_STATUSES]}
          />
          <FilterSelect
            label="Type"
            value={filters.type}
            onChange={set("type")}
            options={[...SERVICES]}
          />
          <FilterSelect
            label="Client"
            value={filters.client}
            onChange={set("client")}
            options={data.clients.map((c) => ({ value: c.id, label: c.company }))}
          />
        </Toolbar>
        <DataTable
          caption="Campaigns"
          rows={rows}
          columns={columns}
          rowKey={(c) => c.id}
          rowState={(c) => ({ signature: `${c.status}|${c.assigneeId}` })}
          empty={
            <EmptyState
              icon={Megaphone}
              title="No campaigns match"
              description="Adjust the filters or create a campaign."
              action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
            />
          }
        />
      </Card>
      <CampaignDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
