"use client";

import { BarChart3, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Generating } from "@/components/shared/generating";
import {
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  SimulatedBadge,
  StatusBadge,
} from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/form";
import { formatDate, formatShortDate } from "@/lib/format";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

export function ReportsView() {
  const data = useData();
  const router = useRouter();
  const campaignParam = useSearchParams().get("campaign");
  const requested = data.campaigns.find((item) => item.id === campaignParam);
  const [clientId, setClientId] = useState(requested?.clientId ?? "");
  const [campaignId, setCampaignId] = useState(requested?.id ?? "");
  const [seen, setSeen] = useState(requested?.id);
  if (requested && requested.id !== seen) {
    // Same screen, new link: follow it.
    setSeen(requested.id);
    setClientId(requested.clientId);
    setCampaignId(requested.id);
  }
  const [days, setDays] = useState(30);
  const [generating, setGenerating] = useState(false);
  const campaigns = data.campaigns.filter((item) => item.clientId === clientId);
  const clients = data.clients.filter((client) =>
    data.campaigns.some((item) => item.clientId === client.id),
  );

  const finish = () => {
    const id = actions.generateReport(campaignId, days);
    if (id) router.push(`/reports/${id}`);
    else setGenerating(false);
  };

  return (
    <>
      <PageHeader
        title="AI Reporting Center"
        description="Build a client-ready report preview in a few seconds."
        actions={<SimulatedBadge />}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <Card>
          <CardHeader title="New report" />
          {generating ? (
            <Generating
              title="Generating report preview"
              stages={[
                "Collecting simulated campaign data",
                "Comparing performance trends",
                "Writing the summary",
                "Drafting recommendations",
              ]}
              onDone={finish}
            />
          ) : (
            <form
              className="space-y-4 p-4"
              onSubmit={(event) => {
                event.preventDefault();
                setGenerating(true);
              }}
            >
              <Field label="Client">
                {(a) => (
                  <Select
                    {...a}
                    required
                    value={clientId}
                    onChange={(e) => {
                      setClientId(e.target.value);
                      setCampaignId("");
                    }}
                  >
                    <option value="">Choose a client</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.company}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Campaign" hint={clientId ? undefined : "Choose a client first"}>
                {(a) => (
                  <Select
                    {...a}
                    required
                    disabled={!clientId}
                    value={campaignId}
                    onChange={(e) => setCampaignId(e.target.value)}
                  >
                    <option value="">Choose a campaign</option>
                    {campaigns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Reporting period">
                {(a) => (
                  <Select {...a} value={days} onChange={(e) => setDays(Number(e.target.value))}>
                    <option value={7}>Last 7 days</option>
                    <option value={30}>Last 30 days</option>
                    <option value={90}>Last 90 days</option>
                  </Select>
                )}
              </Field>
              <Button
                data-tour="generate-report"
                type="submit"
                variant="ai"
                className="w-full"
                disabled={!campaignId}
              >
                <Sparkles />
                Generate report preview
              </Button>
            </form>
          )}
        </Card>

        <Card>
          <CardHeader title="Reports" description={`${data.reports.length} saved`} />
          {data.reports.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No reports yet"
              description="Generate your first preview using the form."
            />
          ) : (
            <ul className="divide-y">
              {data.reports.map((report) => {
                const campaign = data.campaigns.find((c) => c.id === report.campaignId);
                return (
                  <li key={report.id}>
                    <Link
                      href={`/reports/${report.id}`}
                      className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-subtle/60"
                    >
                      <span className="min-w-0 flex-1 basis-52">
                        <span className="block text-[13px] font-medium">{campaign?.name}</span>
                        <span className="text-xs text-faint">
                          {data.clients.find((c) => c.id === report.clientId)?.company} ·{" "}
                          {formatShortDate(report.periodStart)} – {formatDate(report.periodEnd)}
                        </span>
                      </span>
                      <StatusBadge status={report.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
