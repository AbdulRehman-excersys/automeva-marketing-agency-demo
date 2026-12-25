"use client";

import { JourneyPanel } from "@/components/shared/journey";
import { ArrowLeft, Megaphone, Eye, Sparkles, Stamp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  Avatar,
  Card,
  CardHeader,
  Details,
  EmptyState,
  Person,
  StatusBadge,
} from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/controls";
import { Select } from "@/components/ui/form";
import { CLIENT_STATUSES, type ClientStatus } from "@/domain/types";
import { formatDate, formatMoney } from "@/lib/format";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";
import { ActivityPanel, AssetsPanel, ChecklistPanel, NotesPanel } from "./client-panels";

export function ClientDetailView({ id }: { id: string }) {
  const data = useData();
  const [tab, setTab] = useState("overview");
  const client = data.clients.find((item) => item.id === id);
  if (!client) {
    return (
      <EmptyState
        icon={Megaphone}
        title="Client not found"
        description="It may have been removed by a demo reset."
        action={
          <Button asChild>
            <Link href="/clients">Back to clients</Link>
          </Button>
        }
      />
    );
  }

  const campaigns = data.campaigns.filter((item) => item.clientId === id);
  const approvals = data.approvals.filter(
    (item) => item.clientId === id && item.status !== "Approved",
  );
  const manager = data.team.find((member) => member.id === client.accountManagerId);
  const onboarding = data.onboardings.find((item) => item.clientId === id);

  return (
    <>
      <Link
        href="/clients"
        className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Clients
      </Link>
      <Card className="mb-5 flex flex-wrap items-center gap-4 p-4 sm:p-5">
        <Avatar square name={client.company} className="size-12 text-base" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{client.company}</h1>
            <StatusBadge status={client.status} />
          </div>
          <p className="text-muted">
            {client.industry} · {client.location} · {client.website}
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Select
            aria-label="Client status"
            className="flex-1 sm:w-36"
            value={client.status}
            onChange={(e) => {
              actions.setClientStatus(id, e.target.value as ClientStatus);
              toast.success(`Status set to ${e.target.value}`);
            }}
          >
            {CLIENT_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </Select>
          <Select
            aria-label="Account manager"
            className="flex-1 sm:w-48"
            value={client.accountManagerId ?? ""}
            onChange={(e) => {
              actions.assignManager(id, e.target.value || null);
              toast.success("Account manager updated");
            }}
          >
            <option value="">No account manager</option>
            {data.team.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </Select>
          <Button asChild>
            <Link href={`/portal/${id}`}>
              <Eye />
              Client view
            </Link>
          </Button>
          {(client.status === "Onboarding" || onboarding) && (
            <Button asChild variant="ai">
              <Link href={`/onboarding/${id}`}>
                <Sparkles />
                {onboarding?.completedAt ? "View brief" : "Continue onboarding"}
              </Link>
            </Button>
          )}
        </div>
      </Card>
      <JourneyPanel clientId={id} className="mb-5" />

      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: "overview", label: "Overview" },
          { value: "work", label: "Campaigns and approvals", count: campaigns.length },
          { value: "onboarding", label: "Onboarding and assets" },
          { value: "activity", label: "Notes and activity", count: client.notes.length },
        ]}
      >
        {tab === "overview" && (
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader title="Company profile" />
              <div className="p-4">
                <Details
                  items={[
                    ["Service package", client.servicePackage],
                    ["Services", client.services.join(", ")],
                    ["Monthly retainer", formatMoney(client.monthlyRetainer)],
                    ["Start date", formatDate(client.startDate)],
                    ["Account manager", <Person key="m" name={manager?.name} />],
                  ]}
                />
              </div>
            </Card>
            <Card>
              <CardHeader title="Primary contact" />
              <div className="p-4">
                <Details
                  items={[
                    ["Name", client.contact.name],
                    ["Role", client.contact.role],
                    ["Email", client.contact.email],
                    ["Phone", client.contact.phone],
                    ["Preferred channel", client.communication.channel],
                    ["Cadence", client.communication.cadence],
                  ]}
                />
              </div>
            </Card>
            <Card>
              <CardHeader title="Client objectives" />
              {client.objectives.length ? (
                <ul className="space-y-2 p-4">
                  {client.objectives.map((objective) => (
                    <li key={objective} className="flex gap-2 text-[13px]">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                      {objective}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="p-4 text-[13px] text-muted">
                  Objectives are captured during onboarding.
                </p>
              )}
            </Card>
          </div>
        )}
        {tab === "work" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Campaigns and projects" />
              {campaigns.length === 0 ? (
                <EmptyState
                  icon={Megaphone}
                  title="No campaigns yet"
                  description="Completing onboarding creates the first campaign."
                />
              ) : (
                <ul className="divide-y">
                  {campaigns.map((campaign) => (
                    <li key={campaign.id}>
                      <Link
                        href={`/campaigns/${campaign.id}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-subtle/60"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium">
                            {campaign.name}
                          </span>
                          <span className="text-xs text-faint">
                            {campaign.type} · {formatMoney(campaign.budget)}/month
                          </span>
                        </span>
                        <StatusBadge status={campaign.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <CardHeader title="Open approvals" />
              {approvals.length === 0 ? (
                <EmptyState
                  icon={Stamp}
                  title="Nothing pending"
                  description="There is nothing waiting on this client."
                />
              ) : (
                <ul className="divide-y">
                  {approvals.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/approvals?item=${item.id}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-subtle/60"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium">
                            {item.title}
                          </span>
                          <span className="text-xs text-faint">{item.type}</span>
                        </span>
                        <StatusBadge status={item.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        )}
        {tab === "onboarding" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <ChecklistPanel client={client} />
            <AssetsPanel client={client} />
          </div>
        )}
        {tab === "activity" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <NotesPanel client={client} />
            <ActivityPanel clientId={id} />
          </div>
        )}
      </Tabs>
    </>
  );
}
