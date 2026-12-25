"use client";

import { CheckSquare, Plus, Shuffle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { JourneyPanel } from "@/components/shared/journey";
import { DataTable, Toolbar, type Column } from "@/components/shared/data-table";
import {
  Card,
  EmptyState,
  PageHeader,
  StatusBadge,
  Timeline,
} from "@/components/shared/primitives";
import { FilterSelect, SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/form";
import { isOverdue } from "@/domain/logic/selectors";
import { TASK_STATUSES, type Task, type TaskStatus } from "@/domain/types";
import { useToday } from "@/hooks/use-today";
import { isJustNow } from "@/lib/date";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";
import { TaskBoard } from "./task-board";
import { TaskForm } from "./task-form";

export function TasksView() {
  const data = useData();
  const today = useToday();
  const router = useRouter();
  const params = useSearchParams();
  const [view, setView] = useState<"list" | "board">("list");
  const [creating, setCreating] = useState(false);
  const [filters, setFilters] = useState({
    query: "",
    client: params.get("client") ?? "",
    campaign: params.get("campaign") ?? "",
    assignee: params.get("assignee") ?? "",
    due: params.get("view") === "overdue" ? "overdue" : "",
  });
  const clientParam = params.get("client") ?? "";
  const [seenClient, setSeenClient] = useState(clientParam);
  if (clientParam !== seenClient) {
    setSeenClient(clientParam);
    if (clientParam)
      setFilters({ query: "", client: clientParam, campaign: "", assignee: "", due: "" });
  }
  const set = (key: keyof typeof filters) => (value: string) =>
    setFilters((current) => ({
      ...current,
      [key]: value,
      ...(key === "client" ? { campaign: "" } : {}),
    }));
  const clear = () => setFilters({ query: "", client: "", campaign: "", assignee: "", due: "" });

  const openId = params.get("task");
  const openTask = data.tasks.find((task) => task.id === openId);
  const open = (id: string | null) =>
    router.replace(id ? `/tasks?task=${id}` : "/tasks", { scroll: false });

  const clientName = (task: Task) =>
    data.clients.find((c) => c.id === task.clientId)?.company ?? "";
  const campaignName = (task: Task) =>
    data.campaigns.find((c) => c.id === task.campaignId)?.name ?? "—";

  const rows = data.tasks.filter(
    (task) =>
      `${task.title} ${clientName(task)}`
        .toLowerCase()
        .includes(filters.query.trim().toLowerCase()) &&
      (!filters.client || task.clientId === filters.client) &&
      (!filters.campaign || task.campaignId === filters.campaign) &&
      (!filters.assignee ||
        (filters.assignee === "none" ? !task.assigneeId : task.assigneeId === filters.assignee)) &&
      (!filters.due || isOverdue(task, today)),
  );

  const unassigned = rows.filter((task) => !task.assigneeId && task.status !== "Done");
  const balance = () => {
    actions.balanceAssignments(unassigned.map((task) => task.id));
    toast.success(
      `${unassigned.length} ${unassigned.length === 1 ? "task" : "tasks"} assigned by workload`,
    );
  };

  const columns: Column<Task>[] = [
    {
      key: "title",
      header: "Task",
      sortValue: (t) => t.title,
      cell: (t) => (
        <button
          type="button"
          onClick={() => open(t.id)}
          className="min-w-44 text-left font-medium hover:underline"
        >
          {t.title}
          <span className="block text-xs font-normal text-faint">{clientName(t)}</span>
        </button>
      ),
    },
    {
      key: "campaign",
      header: "Campaign",
      sortValue: campaignName,
      cell: (t) => <span className="text-muted">{campaignName(t)}</span>,
    },
    {
      key: "assignee",
      header: "Assigned to",
      sortValue: (t) => data.team.find((m) => m.id === t.assigneeId)?.name ?? "",
      cell: (t) => (
        <Select
          aria-label={`Assign ${t.title}`}
          className="w-40"
          value={t.assigneeId ?? ""}
          onChange={(e) => actions.updateTask(t.id, { assigneeId: e.target.value || null })}
        >
          <option value="">Unassigned</option>
          {data.team.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </Select>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      sortValue: (t) => ["Low", "Medium", "High", "Urgent"].indexOf(t.priority),
      cell: (t) => <StatusBadge status={t.priority} />,
    },
    {
      key: "status",
      header: "Status",
      sortValue: (t) => TASK_STATUSES.indexOf(t.status),
      cell: (t) => (
        <Select
          aria-label={`Status of ${t.title}`}
          className="w-32"
          value={t.status}
          onChange={(e) => actions.updateTask(t.id, { status: e.target.value as TaskStatus })}
        >
          {TASK_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      ),
    },
    {
      key: "due",
      header: "Due date",
      sortValue: (t) => `${t.status === "Done" ? 1 : 0}${t.dueDate}`, // open work first
      cell: (t) => (
        <Input
          type="date"
          aria-label={`Due date of ${t.title}`}
          className={cn("w-38", isOverdue(t, today) && "border-bad text-bad")}
          value={t.dueDate}
          onChange={(e) => e.target.value && actions.updateTask(t.id, { dueDate: e.target.value })}
        />
      ),
    },
  ];

  const campaignOptions = data.campaigns
    .filter((c) => !filters.client || c.clientId === filters.client)
    .map((c) => ({ value: c.id, label: c.name }));

  return (
    <>
      <PageHeader
        title="Tasks"
        description={`${rows.length} of ${data.tasks.length} tasks`}
        actions={
          <>
            <Segmented
              label="View"
              value={view}
              onChange={setView}
              options={[
                { value: "list", label: "List" },
                { value: "board", label: "Board" },
              ]}
            />
            {unassigned.length > 0 && (
              <Button data-tour="assign" onClick={balance}>
                <Shuffle />
                Balance workload ({unassigned.length})
              </Button>
            )}
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Plus />
              New task
            </Button>
          </>
        }
      />
      {filters.client && <JourneyPanel clientId={filters.client} className="mb-4" />}
      <Card className={cn("overflow-hidden", view === "board" && "mb-3")}>
        <Toolbar>
          <SearchInput value={filters.query} onChange={set("query")} placeholder="Search tasks" />
          <FilterSelect
            label="Client"
            value={filters.client}
            onChange={set("client")}
            options={data.clients.map((c) => ({ value: c.id, label: c.company }))}
          />
          <FilterSelect
            label="Campaign"
            value={filters.campaign}
            onChange={set("campaign")}
            options={campaignOptions}
          />
          <FilterSelect
            label="Assignee"
            value={filters.assignee}
            onChange={set("assignee")}
            options={[
              { value: "none", label: "Unassigned" },
              ...data.team.map((m) => ({ value: m.id, label: m.name })),
            ]}
          />
          <FilterSelect
            label="Due"
            value={filters.due}
            onChange={set("due")}
            options={[{ value: "overdue", label: "Overdue only" }]}
          />
        </Toolbar>
        {view === "list" && (
          <DataTable
            caption="Tasks"
            rows={rows}
            columns={columns}
            rowKey={(t) => t.id}
            rowState={(t) => ({
              signature: `${t.assigneeId}|${t.status}|${t.dueDate}|${t.priority}`,
              fresh: isJustNow(t.createdAt),
            })}
            initialSort={{ key: "due" }}
            empty={
              <EmptyState
                icon={CheckSquare}
                title="No tasks match"
                description="Adjust the filters or create a task."
                action={<Button onClick={clear}>Clear filters</Button>}
              />
            }
          />
        )}
      </Card>
      {view === "board" && <TaskBoard tasks={rows} today={today} onOpen={open} />}

      <Dialog variant="drawer" open={creating} onOpenChange={setCreating} title="New task">
        <TaskForm
          defaults={{ clientId: filters.client, campaignId: filters.campaign }}
          onDone={() => setCreating(false)}
        />
      </Dialog>
      <Dialog
        variant="drawer"
        open={Boolean(openTask)}
        onOpenChange={(value) => !value && open(null)}
        title={openTask?.title ?? "Task"}
        description={openTask ? clientName(openTask) : undefined}
      >
        {openTask && (
          <>
            <TaskForm key={openTask.id} task={openTask} onDone={() => open(null)} />
            <h3 className="mt-6 mb-3 border-t pt-4 text-sm font-semibold">Activity history</h3>
            <Timeline
              items={openTask.history.map((entry) => ({
                id: entry.id,
                title: entry.message,
                meta: timeAgo(entry.at),
              }))}
            />
          </>
        )}
      </Dialog>
    </>
  );
}
