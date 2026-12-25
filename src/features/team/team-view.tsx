"use client";

import { Plus, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, Card, PageHeader, Progress } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/form";
import { openTasks, workloadOf } from "@/domain/logic/selectors";
import type { TeamMember } from "@/domain/types";
import { useToday } from "@/hooks/use-today";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";
import { MemberDialog } from "./member-dialog";

function AssignDialog({ member, onClose }: { member: TeamMember | null; onClose: () => void }) {
  const data = useData();
  const candidates = openTasks(data.tasks)
    .filter((task) => task.assigneeId !== member?.id)
    .sort((a, b) => Number(Boolean(a.assigneeId)) - Number(Boolean(b.assigneeId)));
  return (
    <Dialog
      variant="drawer"
      open={Boolean(member)}
      onOpenChange={(open) => !open && onClose()}
      title={`Assign work to ${member?.name ?? ""}`}
      description="Unassigned tasks are listed first."
    >
      <ul className="divide-y">
        {candidates.map((task) => (
          <li key={task.id} className="flex items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium">{task.title}</span>
              <span className="text-xs text-faint">
                {data.clients.find((c) => c.id === task.clientId)?.company} ·{" "}
                {data.team.find((m) => m.id === task.assigneeId)?.name ?? "Unassigned"}
              </span>
            </span>
            <Button
              size="sm"
              onClick={() => {
                actions.updateTask(task.id, { assigneeId: member!.id });
                toast.success(`Assigned to ${member!.name}`);
              }}
            >
              Assign
            </Button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

export function TeamView() {
  const data = useData();
  const today = useToday();
  const [assigning, setAssigning] = useState<TeamMember | null>(null);
  const [editing, setEditing] = useState<TeamMember | "new" | null>(null);

  return (
    <>
      <PageHeader
        title="Team"
        description="Capacity and ownership across the agency"
        actions={
          <Button variant="primary" onClick={() => setEditing("new")}>
            <UserPlus />
            Add member
          </Button>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {data.team.map((member) => {
          const load = workloadOf(data, member, today);
          return (
            <Card key={member.id} className="flex flex-col p-4">
              <div className="flex items-center gap-3">
                <Avatar name={member.name} className="size-10 text-sm" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-semibold">{member.name}</h2>
                  <p className="truncate text-xs text-faint">{member.role}</p>
                </div>
                <Select
                  aria-label={`Availability of ${member.name}`}
                  className="w-32"
                  value={member.status}
                  onChange={(e) =>
                    actions.updateTeamMember(member.id, {
                      status: e.target.value as TeamMember["status"],
                    })
                  }
                >
                  <option>Available</option>
                  <option>Busy</option>
                  <option>On leave</option>
                </Select>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[13px]">
                  <span className="text-muted">Workload</span>
                  <span className="tabular-nums">{load.load}%</span>
                </div>
                <Progress
                  value={load.load}
                  label={`${member.name} workload`}
                  tone={load.load > 100 ? "bad" : load.load > 75 ? "warn" : "accent"}
                />
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ["Active tasks", load.open],
                  ["Overdue", load.overdue],
                  ["Clients", load.clients.length],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-subtle py-2">
                    <dt className="text-[11px] text-faint">{label}</dt>
                    <dd className="font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 flex-1 text-xs text-muted">
                {load.clients.length ? (
                  <>
                    Manages{" "}
                    {load.clients.map((c, i) => (
                      <span key={c.id}>
                        {i > 0 && ", "}
                        <Link href={`/clients/${c.id}`} className="hover:underline">
                          {c.company}
                        </Link>
                      </span>
                    ))}
                  </>
                ) : (
                  "No clients as account manager"
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
                <Button size="sm" onClick={() => setAssigning(member)}>
                  <Plus />
                  Assign task
                </Button>
                <Button size="sm" variant="ghost" asChild>
                  <Link href={`/tasks?assignee=${member.id}`}>View tasks</Link>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto"
                  onClick={() => setEditing(member)}
                >
                  Edit
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
      <AssignDialog member={assigning} onClose={() => setAssigning(null)} />
      <MemberDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        member={editing && editing !== "new" ? editing : undefined}
      />
    </>
  );
}
