"use client";

import { ArrowLeft, Plus, Stamp } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/shared/primitives";
import { FilterSelect } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/controls";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useData } from "@/store/app-store";
import { ApprovalDetail } from "./approval-detail";
import { SubmitDialog } from "./submit-dialog";

const TABS = ["Pending", "Revisions requested", "Approved", "All"];

export function ApprovalsView() {
  const data = useData();
  const router = useRouter();
  const selectedId = useSearchParams().get("item");
  const linked = data.approvals.find((item) => item.id === selectedId);
  const [tab, setTab] = useState<string>(linked?.status ?? "Pending");
  const [seen, setSeen] = useState(selectedId);
  if (selectedId !== seen) {
    setSeen(selectedId);
    if (linked && tab !== "All") setTab(linked.status);
  }
  const [client, setClient] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const inClient = data.approvals.filter((item) => !client || item.clientId === client);
  const list = inClient.filter((item) => tab === "All" || item.status === tab);
  /** On wide screens the first item is previewed even before one is chosen. */
  const shown = linked ?? list[0];
  const select = (id: string | null) =>
    router.replace(id ? `/approvals?item=${id}` : "/approvals", { scroll: false });

  return (
    <>
      <PageHeader
        title="Client Approval Center"
        description="Everything waiting on a client, in one queue."
        actions={
          <Button variant="primary" onClick={() => setSubmitting(true)}>
            <Plus />
            Submit item
          </Button>
        }
      />
      <div
        className={cn(
          "flex items-start justify-between gap-3 max-sm:flex-col max-sm:gap-0 max-sm:pb-3",
          linked && "max-lg:hidden",
        )}
      >
        <div className="min-w-0 flex-1 max-sm:w-full">
          <Tabs
            value={tab}
            onValueChange={(value) => {
              setTab(value);
              select(null);
            }}
            tabs={TABS.map((value) => ({
              value,
              label: value,
              count: inClient.filter((i) => value === "All" || i.status === value).length,
            }))}
          >
            {null}
          </Tabs>
        </div>
        <FilterSelect
          label="Client"
          value={client}
          onChange={(value) => {
            setClient(value);
            select(null);
          }}
          options={data.clients.map((c) => ({ value: c.id, label: c.company }))}
        />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card className={cn("overflow-hidden", linked && "max-lg:hidden")}>
          {list.length === 0 ? (
            <EmptyState icon={Stamp} title="Nothing here" description="No items match this view." />
          ) : (
            <ul className="divide-y">
              {list.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={shown?.id === item.id}
                    onClick={() => select(item.id)}
                    className={cn(
                      "block w-full border-l-2 px-4 py-3 text-left",
                      shown?.id === item.id
                        ? "border-accent bg-accent-soft/60"
                        : "border-transparent hover:bg-subtle/60",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2 text-xs text-faint">
                      <span className="truncate">
                        {data.clients.find((c) => c.id === item.clientId)?.company} · {item.type}
                      </span>
                      <span className="shrink-0">{timeAgo(item.submittedAt)}</span>
                    </span>
                    <span className="my-1 block text-[13px] font-medium">{item.title}</span>
                    <span className="flex items-center justify-between gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs text-faint">
                        {data.team.find((m) => m.id === item.managerId)?.name ?? "No manager"}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        {shown && (
          <div className={cn("min-w-0", !linked && "max-lg:hidden")}>
            <Button
              variant="ghost"
              size="sm"
              className="mb-2 lg:hidden"
              onClick={() => select(null)}
            >
              <ArrowLeft />
              All items
            </Button>
            <ApprovalDetail key={shown.id} approval={shown} />
          </div>
        )}
      </div>
      <SubmitDialog open={submitting} onOpenChange={setSubmitting} />
    </>
  );
}
