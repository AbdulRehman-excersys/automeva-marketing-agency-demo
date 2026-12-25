"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { approvalSchema } from "@/domain/schemas";
import { APPROVAL_TYPES } from "@/domain/types";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

type Values = z.infer<typeof approvalSchema>;

export function SubmitDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Submit for approval"
      description="Adds an item to the client's approval queue. Nothing is sent."
    >
      <SubmitForm onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}

function SubmitForm({ onDone }: { onDone: () => void }) {
  const data = useData();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(approvalSchema),
    defaultValues: { clientId: "", campaignId: "", title: "", type: "Creative", summary: "" },
  });
  const clientId = useWatch({ control, name: "clientId" });
  const submit = handleSubmit((values) => {
    actions.requestApproval({ ...values, campaignId: values.campaignId || null });
    toast.success("Added to the approval queue");
    onDone();
  });

  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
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
            {data.campaigns
              .filter((c) => c.clientId === clientId)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </Select>
        )}
      </Field>
      <Field label="Item title" error={errors.title?.message}>
        {(a) => <Input {...a} {...register("title")} />}
      </Field>
      <Field label="Type">
        {(a) => (
          <Select {...a} {...register("type")}>
            {APPROVAL_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field
        label="What should the client review?"
        className="sm:col-span-2"
        error={errors.summary?.message}
      >
        {(a) => <Textarea {...a} {...register("summary")} />}
      </Field>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="primary">
          Submit
        </Button>
      </div>
    </form>
  );
}
