"use client";

import { isJustNow } from "@/lib/date";
import { Building2, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { DataTable, Toolbar, type Column } from "@/components/shared/data-table";
import {
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  Person,
  Progress,
  StatusBadge,
} from "@/components/shared/primitives";
import { FilterSelect, SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { lastActivity, onboardingProgress } from "@/domain/logic/selectors";
import { CLIENT_STATUSES, type Client } from "@/domain/types";
import { formatDate, timeAgo } from "@/lib/format";
import { useData } from "@/store/app-store";
import { NewClientDialog } from "./new-client-dialog";

const NO_FILTERS = { query: "", status: "", industry: "", manager: "" };

export function ClientsView() {
  const data = useData();
  const router = useRouter();
  const creating = useSearchParams().get("new") === "1";
  const [filters, setFilters] = useState(NO_FILTERS);
  const set = (key: keyof typeof NO_FILTERS) => (value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const setCreating = (open: boolean) =>
    router.replace(open ? "/clients?new=1" : "/clients", { scroll: false });

  const manager = (client: Client) =>
    data.team.find((member) => member.id === client.accountManagerId)?.name;
  const activeCampaigns = (client: Client) =>
    data.campaigns.filter((c) => c.clientId === client.id && c.status === "Active").length;

  const rows = data.clients.filter(
    (client) =>
      `${client.company} ${client.contact.name} ${client.location}`
        .toLowerCase()
        .includes(filters.query.trim().toLowerCase()) &&
      (!filters.status || client.status === filters.status) &&
      (!filters.industry || client.industry === filters.industry) &&
      (!filters.manager || client.accountManagerId === filters.manager),
  );

  const columns: Column<Client>[] = [
    {
      key: "company",
      header: "Company",
      sortValue: (c) => c.company,
      cell: (c) => (
        <Link href={`/clients/${c.id}`} className="group flex items-center gap-2.5">
          <Avatar square name={c.company} />
          <span className="min-w-0">
            <span className="block font-medium group-hover:underline">{c.company}</span>
            <span className="block text-xs text-faint">{c.industry}</span>
          </span>
        </Link>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (c) => c.status,
      cell: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: "manager",
      header: "Account manager",
      sortValue: (c) => manager(c) ?? "",
      cell: (c) => <Person name={manager(c)} />,
    },
    {
      key: "campaigns",
      header: "Active campaigns",
      sortValue: activeCampaigns,
      cell: (c) => <span className="tabular-nums">{activeCampaigns(c)}</span>,
    },
    {
      key: "onboarding",
      header: "Onboarding",
      sortValue: (c) => onboardingProgress(data, c),
      cell: (c) => {
        const value = onboardingProgress(data, c);
        return (
          <span className="flex items-center gap-2">
            <span className="w-16">
              <Progress value={value} label={`${c.company} onboarding`} />
            </span>
            <span className="text-xs text-faint tabular-nums">{value}%</span>
          </span>
        );
      },
    },
    {
      key: "start",
      header: "Start date",
      sortValue: (c) => c.startDate,
      cell: (c) => <span className="whitespace-nowrap">{formatDate(c.startDate)}</span>,
    },
    {
      key: "activity",
      header: "Recent activity",
      sortValue: (c) => lastActivity(data, c.id)?.at ?? "",
      cell: (c) => {
        const event = lastActivity(data, c.id);
        return event ? (
          <span className="block max-w-56 text-xs text-muted">
            <span className="line-clamp-1">{event.message}</span>
            <span className="text-faint">{timeAgo(event.at)}</span>
          </span>
        ) : (
          <span className="text-faint">No activity yet</span>
        );
      },
    },
  ];

  const industries = [...new Set(data.clients.map((client) => client.industry))].sort();

  return (
    <>
      <PageHeader
        title="Clients"
        description={`${rows.length} of ${data.clients.length} clients`}
        actions={
          <Button data-tour="add-client" variant="primary" onClick={() => setCreating(true)}>
            <Plus />
            New client
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <Toolbar>
          <SearchInput
            value={filters.query}
            onChange={set("query")}
            placeholder="Search clients or contacts"
          />
          <FilterSelect
            label="Status"
            value={filters.status}
            onChange={set("status")}
            options={[...CLIENT_STATUSES]}
          />
          <FilterSelect
            label="Industry"
            value={filters.industry}
            onChange={set("industry")}
            options={industries}
          />
          <FilterSelect
            label="Manager"
            value={filters.manager}
            onChange={set("manager")}
            options={data.team.map((m) => ({ value: m.id, label: m.name }))}
          />
        </Toolbar>
        <DataTable
          caption="Clients"
          rows={rows}
          columns={columns}
          rowKey={(client) => client.id}
          rowState={(client) => ({
            signature: `${client.status}|${client.accountManagerId}`,
            fresh:
              lastActivity(data, client.id)?.message.startsWith("signed ") === true &&
              isJustNow(lastActivity(data, client.id)!.at, 20),
          })}
          initialSort={{ key: "start", descending: true }}
          empty={
            <EmptyState
              icon={Building2}
              title="No clients match"
              description="Try a different search or clear the filters."
              action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
            />
          }
        />
      </Card>
      <NewClientDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
