"use client";

import { useState } from "react";
import { Person, StatusBadge } from "@/components/shared/primitives";
import { Select } from "@/components/ui/form";
import { isOverdue } from "@/domain/logic/selectors";
import { TASK_STATUSES, type Task, type TaskStatus } from "@/domain/types";
import { formatDue } from "@/lib/format";
import { cn } from "@/lib/utils";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

/** Cards can be dragged between columns; the status menu is the keyboard and touch equivalent. */
export function TaskBoard({
  tasks,
  today,
  onOpen,
}: {
  tasks: Task[];
  today: string;
  onOpen: (id: string) => void;
}) {
  const data = useData();
  const [over, setOver] = useState<TaskStatus | null>(null);

  return (
    <div className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0">
      {TASK_STATUSES.map((status) => {
        const column = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            aria-label={status}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(status);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(event) => {
              event.preventDefault();
              setOver(null);
              actions.updateTask(event.dataTransfer.getData("text/plain"), { status });
            }}
            className={cn(
              "w-72 shrink-0 rounded-xl bg-subtle p-2 xl:w-auto xl:flex-1",
              over === status && "outline-2 outline-accent",
            )}
          >
            <header className="flex items-center justify-between px-1 pb-2">
              <StatusBadge status={status} />
              <span className="text-xs text-faint tabular-nums">{column.length}</span>
            </header>
            <ul className="space-y-2">
              {column.map((task) => (
                <li
                  key={task.id}
                  draggable
                  onDragStart={(event) => event.dataTransfer.setData("text/plain", task.id)}
                  className="animate-rise cursor-grab rounded-lg border bg-surface p-3 shadow-card transition-[box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:shadow-raised active:cursor-grabbing"
                >
                  <button
                    type="button"
                    onClick={() => onOpen(task.id)}
                    className="block text-left text-[13px] font-medium hover:underline"
                  >
                    {task.title}
                  </button>
                  <p className="mt-0.5 text-xs text-faint">
                    {data.clients.find((c) => c.id === task.clientId)?.company}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <Person name={data.team.find((m) => m.id === task.assigneeId)?.name} />
                    <span
                      className={cn("shrink-0", isOverdue(task, today) ? "text-bad" : "text-faint")}
                    >
                      {formatDue(task.dueDate, today)}
                    </span>
                  </div>
                  <Select
                    aria-label={`Move ${task.title}`}
                    className="mt-2"
                    value={task.status}
                    onChange={(event) =>
                      actions.updateTask(task.id, { status: event.target.value as TaskStatus })
                    }
                  >
                    {TASK_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </Select>
                </li>
              ))}
              {column.length === 0 && (
                <li className="rounded-lg border border-dashed border-line-strong py-6 text-center text-xs text-faint">
                  No tasks
                </li>
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
