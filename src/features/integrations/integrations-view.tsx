"use client";

import { Card, PageHeader, StatusBadge } from "@/components/shared/primitives";

const GROUPS = [
  {
    title: "Getting paid and accounting",
    items: [
      ["Stripe", "Card and bank payments on invoices"],
      ["Xero", "Invoices and payments kept in step with the books"],
      ["QuickBooks", "Invoices and payments kept in step with the books"],
      ["E-invoicing (Peppol)", "Structured invoices where a country requires them"],
    ],
  },
  {
    title: "Advertising and analytics",
    items: [
      ["Google Ads", "Spend and results in place of simulated figures"],
      ["Meta Ads", "Spend and results in place of simulated figures"],
      ["Google Analytics", "Website conversions in client reports"],
    ],
  },
  {
    title: "Communication",
    items: [
      ["Email", "Send invoices, reminders and approval requests"],
      ["Slack", "Tell the team when a client approves or pays"],
    ],
  },
] as const;

export function IntegrationsView() {
  return (
    <>
      <PageHeader
        title="Integrations"
        description="Planned connections. None is active in this demo, and no account is linked."
      />
      <div className="space-y-6">
        {GROUPS.map((group) => (
          <section key={group.title} aria-label={group.title}>
            <h2 className="mb-2 text-sm font-semibold">{group.title}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {group.items.map(([name, use]) => (
                <li key={name}>
                  <Card className="h-full p-4">
                    <div className="mb-1.5 flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-semibold">{name}</h3>
                      <StatusBadge status="Planned" />
                    </div>
                    <p className="text-[13px] text-muted">{use}</p>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
