"use client";

import { Plus, Receipt } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import {
  Card,
  EmptyState,
  MetricStrip,
  PageHeader,
  SimulatedBadge,
  StatusBadge,
} from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/form";
import { billingTotals, invoiceState, profitOf, SAMPLE_HOURLY_COST } from "@/domain/logic/billing";
import { sampleExtraWork } from "@/domain/logic/samples";
import type { ExtraWork, Invoice } from "@/domain/types";
import { useToday } from "@/hooks/use-today";
import { currencyCode, formatDate, formatMoney, formatNumber } from "@/lib/format";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

function ExtraWorkForm({ onDone }: { onDone: () => void }) {
  const data = useData();
  const clients = data.clients.filter((client) => client.status !== "Churned");
  const [clientId, setClientId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        actions.requestExtraWork({ clientId, title: title.trim(), amount: Number(amount) });
        toast.success("Sent to the client for approval (simulated)");
        onDone();
      }}
    >
      <Field label="Client">
        {(a) => (
          <Select {...a} required value={clientId} onChange={(e) => setClientId(e.target.value)}>
            <option value="">Choose a client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.company}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="What was asked for">
        {(a) => <Input {...a} required value={title} onChange={(e) => setTitle(e.target.value)} />}
      </Field>
      <Field label={`Price (${currencyCode()})`}>
        {(a) => (
          <Input
            {...a}
            required
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        )}
      </Field>
      <div className="flex flex-wrap justify-between gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            const sample = sampleExtraWork();
            setTitle(sample.title);
            setAmount(String(sample.amount));
          }}
        >
          Use sample request
        </Button>
        <Button type="submit" variant="primary">
          Ask client to approve
        </Button>
      </div>
    </form>
  );
}

export function BillingView() {
  const data = useData();
  const today = useToday();
  const requested = useSearchParams().get("tab");
  const [tab, setTab] = useState(requested ?? "invoices");
  const [seen, setSeen] = useState(requested);
  if (requested !== seen) {
    setSeen(requested);
    setTab(requested ?? "invoices");
  }
  const [logging, setLogging] = useState(false);
  const totals = billingTotals(data.invoices, today);
  const company = (id: string) => data.clients.find((c) => c.id === id)?.company ?? "";

  const columns: Column<Invoice>[] = [
    {
      key: "number",
      header: "Invoice",
      sortValue: (i) => i.number,
      cell: (i) => (
        <span className="block min-w-44">
          <Link href={`/portal/${i.clientId}`} className="font-medium hover:underline">
            {company(i.clientId)}
          </Link>
          <span className="block text-xs text-faint">
            {i.number} · {i.description}
          </span>
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      sortValue: (i) => i.amount,
      cell: (i) => <span className="font-medium tabular-nums">{formatMoney(i.amount)}</span>,
    },
    {
      key: "due",
      header: "Due",
      sortValue: (i) => i.dueOn,
      cell: (i) => <span className="text-muted">{formatDate(i.dueOn)}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortValue: (i) => invoiceState(i, today),
      cell: (i) => (
        <span className="block">
          <StatusBadge status={invoiceState(i, today)} />
          {i.remindedAt && i.status === "Sent" && (
            <span className="block text-xs text-faint">Reminder sent</span>
          )}
        </span>
      ),
    },
    {
      key: "action",
      header: "Next step",
      cell: (i) =>
        i.status === "Draft" ? (
          <Button
            size="sm"
            variant="primary"
            data-tour="send-invoice"
            onClick={() => {
              actions.sendInvoice(i.id);
              toast.success(`${i.number} sent (simulated)`);
            }}
          >
            Send invoice
          </Button>
        ) : i.status === "Sent" ? (
          <span className="flex gap-2">
            <Button
              size="sm"
              onClick={() => {
                actions.remindInvoice(i.id);
                toast.success("Reminder sent (simulated)");
              }}
            >
              Remind
            </Button>
            <Button
              size="sm"
              onClick={() => {
                actions.payInvoice(i.id);
                toast.success(`${i.number} marked paid`);
              }}
            >
              Mark paid
            </Button>
          </span>
        ) : (
          <span className="text-xs text-faint">
            {i.paidOn ? `Paid ${formatDate(i.paidOn)}` : ""}
          </span>
        ),
    },
  ];

  const extraColumns: Column<ExtraWork>[] = [
    {
      key: "title",
      header: "Request",
      sortValue: (e) => e.title,
      cell: (e) => (
        <span className="block min-w-44">
          <span className="font-medium">{e.title}</span>
          <Link href={`/portal/${e.clientId}`} className="block text-xs text-faint hover:underline">
            {company(e.clientId)}
          </Link>
        </span>
      ),
    },
    {
      key: "amount",
      header: "Price",
      sortValue: (e) => e.amount,
      cell: (e) => <span className="font-medium tabular-nums">{formatMoney(e.amount)}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortValue: (e) => e.status,
      cell: (e) => <StatusBadge status={e.status} />,
    },
    {
      key: "invoice",
      header: "Invoice",
      cell: (e) => (
        <span className="text-muted">
          {data.invoices.find((i) => i.id === e.invoiceId)?.number ?? "Not billed yet"}
        </span>
      ),
    },
  ];

  const profit = data.clients
    .filter((client) => client.status === "Active")
    .map((client) => ({ client, ...profitOf(data, client.id)! }));
  const profitColumns: Column<(typeof profit)[number]>[] = [
    {
      key: "client",
      header: "Client",
      sortValue: (p) => p.client.company,
      cell: (p) => <span className="font-medium">{p.client.company}</span>,
    },
    {
      key: "retainer",
      header: "Monthly retainer",
      sortValue: (p) => p.retainer,
      cell: (p) => <span className="tabular-nums">{formatMoney(p.retainer)}</span>,
    },
    {
      key: "hours",
      header: "Estimated hours",
      sortValue: (p) => p.hours,
      cell: (p) => <span className="tabular-nums">{formatNumber(p.hours)}</span>,
    },
    {
      key: "cost",
      header: "Estimated cost",
      sortValue: (p) => p.cost,
      cell: (p) => <span className="tabular-nums">{formatMoney(p.cost)}</span>,
    },
    {
      key: "margin",
      header: "Margin",
      sortValue: (p) => p.margin,
      cell: (p) => (
        <span className={p.margin < 40 ? "font-semibold text-warn" : "font-semibold text-good"}>
          {p.margin}%
        </span>
      ),
    },
  ];

  const empty = (title: string) => (
    <EmptyState icon={Receipt} title={title} description="It will appear here." />
  );

  return (
    <>
      <PageHeader
        title="Billing"
        description="Retainers, extra work and what each client is worth."
        actions={
          <>
            <SimulatedBadge label="Simulated: no money moves" />
            <Button data-tour="log-extra" variant="primary" onClick={() => setLogging(true)}>
              <Plus />
              Log extra work
            </Button>
          </>
        }
      />
      <MetricStrip
        className="mb-5"
        items={[
          {
            label: "Waiting to be paid",
            value: totals.outstanding,
            format: formatMoney,
          },
          {
            label: "Overdue",
            value: totals.overdue,
            format: formatMoney,
            tone: totals.overdue ? "bad" : "neutral",
          },
          { label: "Collected in 30 days", value: totals.collected, format: formatMoney },
          { label: "Draft invoices", value: totals.drafts },
        ]}
      />
      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: "invoices", label: "Invoices", count: data.invoices.length },
          { value: "extra", label: "Extra work", count: data.extras.length },
          { value: "profit", label: "Profit by client" },
        ]}
      >
        <Card className="overflow-hidden">
          {tab === "invoices" && (
            <DataTable
              rows={data.invoices}
              columns={[...columns]}
              rowKey={(i) => i.id}
              caption="Invoices"
              empty={empty("No invoices yet")}
              initialSort={{ key: "number", descending: true }}
              rowState={(i) => ({ signature: `${i.status}${i.remindedAt}` })}
            />
          )}
          {tab === "extra" && (
            <DataTable
              rows={data.extras}
              columns={extraColumns}
              rowKey={(e) => e.id}
              caption="Extra work requests"
              empty={empty("No extra work logged")}
              rowState={(e) => ({ signature: e.status })}
            />
          )}
          {tab === "profit" && (
            <>
              <DataTable
                rows={profit}
                columns={profitColumns}
                rowKey={(p) => p.client.id}
                caption="Estimated profit by client"
                empty={empty("No active clients")}
                initialSort={{ key: "margin" }}
              />
              <p className="border-t px-4 py-3 text-xs text-faint">
                Estimate from services and task count at a sample cost of{" "}
                {formatMoney(SAMPLE_HOURLY_COST)} an hour. It is not tracked time.
              </p>
            </>
          )}
        </Card>
      </Tabs>
      <Dialog
        open={logging}
        onOpenChange={setLogging}
        title="Log extra work"
        description="The client approves it first; then it is invoiced."
      >
        <ExtraWorkForm onDone={() => setLogging(false)} />
      </Dialog>
    </>
  );
}
