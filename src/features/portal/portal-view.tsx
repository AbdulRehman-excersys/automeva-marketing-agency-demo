"use client";

import { ArrowLeft, CheckCircle2, CreditCard, Eye } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Card, CardHeader, EmptyState, StatusBadge } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { invoiceState } from "@/domain/logic/billing";
import { useToday } from "@/hooks/use-today";
import { formatDate, formatMoney } from "@/lib/format";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

const Nothing = ({ text }: { text: string }) => (
  <p className="px-4 py-6 text-center text-[13px] text-muted">{text}</p>
);

/** What the agency's client would see. A preview inside the demo, not a separate login. */
export function PortalView({ clientId }: { clientId: string }) {
  const data = useData();
  const today = useToday();
  const client = data.clients.find((item) => item.id === clientId);
  if (!client)
    return (
      <EmptyState
        icon={Eye}
        title="Client not found"
        description="It may have been removed by a demo reset."
        action={
          <Button asChild>
            <Link href="/clients">Back to clients</Link>
          </Button>
        }
      />
    );

  const approvals = data.approvals.filter(
    (item) => item.clientId === clientId && item.status === "Pending",
  );
  const extras = data.extras.filter(
    (item) => item.clientId === clientId && item.status === "Awaiting client",
  );
  const invoices = data.invoices.filter(
    (item) => item.clientId === clientId && item.status !== "Draft",
  );
  const campaigns = data.campaigns.filter((item) => item.clientId === clientId);
  const reports = data.reports.filter((item) => item.clientId === clientId);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/clients/${clientId}`}
        className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Back to the agency view
      </Link>
      <p className="mb-4 flex items-start gap-2 rounded-lg border border-info/25 bg-info-soft px-3 py-2 text-[13px] text-info">
        <Eye aria-hidden className="mt-0.5 size-4 shrink-0" />
        Preview of what {client.contact.name} would see. Sign-in and payments are not connected.
      </p>
      <header className="mb-4">
        <p className="text-[13px] text-muted">{data.settings.agency.name} client area</p>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">{client.company}</h1>
      </header>

      <div className="space-y-4">
        <Card>
          <CardHeader title="Waiting for you" />
          {approvals.length + extras.length === 0 ? (
            <Nothing text="Nothing to approve right now." />
          ) : (
            <ul className="divide-y">
              {extras.map((extra) => (
                <li key={extra.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">{extra.title}</p>
                    <p className="text-xs text-faint">
                      Outside your monthly plan: {formatMoney(extra.amount)}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => actions.decideExtraWork(extra.id, false)}>
                    Decline
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    data-tour="client-pay"
                    onClick={() => {
                      actions.decideExtraWork(extra.id, true);
                      toast.success("Approved. The invoice is ready below.");
                    }}
                  >
                    <CheckCircle2 />
                    Approve
                  </Button>
                </li>
              ))}
              {approvals.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">{item.title}</p>
                    <p className="text-xs text-faint">{item.type}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      actions.decideApproval(item.id, "Approved");
                      toast.success("Approved (simulated)");
                    }}
                  >
                    <CheckCircle2 />
                    Approve
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Invoices" />
          {invoices.length === 0 ? (
            <Nothing text="No invoices yet." />
          ) : (
            <ul className="divide-y">
              {invoices.map((invoice) => (
                <li key={invoice.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">{invoice.description}</p>
                    <p className="text-xs text-faint">
                      {invoice.number} · due {formatDate(invoice.dueOn)}
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold tabular-nums">
                    {formatMoney(invoice.amount)}
                  </span>
                  <StatusBadge status={invoiceState(invoice, today)} />
                  {invoice.status === "Sent" && (
                    <Button
                      size="sm"
                      variant="primary"
                      data-tour="client-pay"
                      onClick={() => {
                        actions.payInvoice(invoice.id);
                        toast.success("Payment recorded (simulated, no card charged)");
                      }}
                    >
                      <CreditCard />
                      Pay now
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Your campaigns and reports" />
          {campaigns.length + reports.length === 0 ? (
            <Nothing text="Your first campaign is being prepared." />
          ) : (
            <ul className="divide-y">
              {campaigns.map((campaign) => (
                <li key={campaign.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="min-w-0 flex-1 text-[13px]">{campaign.name}</span>
                  <StatusBadge status={campaign.status} />
                </li>
              ))}
              {reports.map((report) => (
                <li key={report.id} className="flex items-center gap-3 px-4 py-3">
                  <Link
                    href={`/reports/${report.id}`}
                    className="min-w-0 flex-1 text-[13px] text-accent hover:underline"
                  >
                    Report to {formatDate(report.periodEnd)}
                  </Link>
                  <StatusBadge status={report.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
