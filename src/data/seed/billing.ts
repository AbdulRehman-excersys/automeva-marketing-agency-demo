/** Sample invoices and extra work for the seeded clients. */
import type { Client, ExtraWork, Invoice } from "@/domain/types";

type Day = (offset: number) => string;
type Ago = (hours: number) => string;

export function buildBilling(
  clients: Client[],
  day: Day,
  ago: Ago,
): { invoices: Invoice[]; extras: ExtraWork[] } {
  const invoices: Invoice[] = [];
  let count = 0;
  const add = (client: Client, issued: number, status: Invoice["status"], paid?: number) => {
    count += 1;
    invoices.unshift({
      id: `inv_seed_${count}`,
      number: `INV-${1000 + count}`,
      clientId: client.id,
      kind: "Retainer",
      description: `${client.servicePackage}: monthly retainer`,
      amount: client.monthlyRetainer,
      status,
      issuedOn: day(issued),
      dueOn: day(issued + 14),
      paidOn: paid === undefined ? null : day(paid),
      remindedAt: null,
    });
  };
  const billed = clients.filter((client) => client.status === "Active");
  billed.forEach((client, index) => add(client, -40 + index, "Paid", -28 + index));
  billed.forEach((client, index) => {
    // One overdue, one already paid, the rest waiting within terms.
    if (index === 0) add(client, -20, "Sent");
    else if (index === 1) add(client, -10, "Paid", -3);
    else add(client, -8 + index, "Sent");
  });
  const extras: ExtraWork[] = billed.slice(1, 2).map((client) => ({
    id: "ext_seed_1",
    clientId: client.id,
    title: "Additional seasonal ad creative set",
    amount: 650,
    status: "Awaiting client",
    createdAt: ago(26),
    invoiceId: null,
  }));
  return { invoices, extras };
}
