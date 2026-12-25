"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { taskSchema } from "@/domain/schemas";
import { PRIORITIES, TASK_STATUSES, type Task } from "@/domain/types";
import { useToday } from "@/hooks/use-today";
import { addDays } from "@/lib/date";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

type Values = z.infer<typeof taskSchema>;

export function TaskForm({
  task,
  defaults,
  onDone,
}: {
  task?: Task;
  defaults?: Partial<Values>;
  onDone: () => void;
}) {
  const data = useData();
  const today = useToday();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(taskSchema),
    defaultValues: task
      ? { ...task, campaignId: task.campaignId ?? "", assigneeId: task.assigneeId ?? "" }
      : {
          title: "",
          description: "",
          clientId: "",
          campaignId: "",
          assigneeId: "",
          priority: data.settings.workflow.defaultPriority,
          status: "To do",
          dueDate: addDays(today, data.settings.workflow.taskLeadDays + 2),
          ...defaults,
        },
  });
  const clientId = useWatch({ control, name: "clientId" });
  const campaigns = data.campaigns.filter((campaign) => campaign.clientId === clientId);

  const submit = handleSubmit((values) => {
    const input = {
      ...values,
      campaignId: values.campaignId || null,
      assigneeId: values.assigneeId || null,
    };
    if (task) actions.updateTask(task.id, input);
    else actions.createTask(input);
    toast.success(task ? "Task saved" : "Task created");
    onDone();
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Title" className="sm:col-span-2" error={errors.title?.message}>
        {(a) => <Input {...a} {...register("title")} />}
      </Field>
      <Field label="Client" error={errors.clientId?.message}>
        {(a) => (
          <Select {...a} {...register("clientId", { onChange: () => setValue("campaignId", "") })}>
            <option value="">Choose a client</option>
            {data.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Campaign">
        {(a) => (
          <Select {...a} {...register("campaignId")}>
            <option value="">No campaign</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Assigned to">
        {(a) => (
          <Select {...a} {...register("assigneeId")}>
            <option value="">Unassigned</option>
            {data.team.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Due date" error={errors.dueDate?.message}>
        {(a) => <Input {...a} type="date" {...register("dueDate")} />}
      </Field>
      <Field label="Priority">
        {(a) => (
          <Select {...a} {...register("priority")}>
            {PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Status">
        {(a) => (
          <Select {...a} {...register("status")}>
            {TASK_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Description" className="sm:col-span-2">
        {(a) => <Textarea {...a} {...register("description")} />}
      </Field>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={Boolean(task) && !isDirty}>
          {task ? "Save task" : "Create task"}
        </Button>
      </div>
    </form>
  );
}
