"use client";

import { currencyCode } from "@/lib/format";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { campaignSchema } from "@/domain/schemas";
import { CAMPAIGN_STATUSES, SERVICES, type Campaign } from "@/domain/types";
import { useToday } from "@/hooks/use-today";
import { addDays } from "@/lib/date";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

type Values = z.infer<typeof campaignSchema>;

export function CampaignDialog({
  open,
  onOpenChange,
  campaign,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaign?: Campaign;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={campaign ? "Edit campaign" : "New campaign"}
    >
      <CampaignForm campaign={campaign} onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}

function CampaignForm({ campaign, onDone }: { campaign?: Campaign; onDone: () => void }) {
  const data = useData();
  const today = useToday();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(campaignSchema),
    defaultValues: campaign
      ? {
          ...campaign,
          assigneeId: campaign.assigneeId ?? "",
          objective: campaign.objectives[0] ?? "",
        }
      : {
          name: "",
          clientId: "",
          type: "Google Ads",
          platform: "Search",
          status: "Planning",
          budget: 2000,
          startDate: addDays(today, 7),
          endDate: addDays(today, 97),
          assigneeId: "",
          objective: "",
        },
  });

  const submit = handleSubmit(({ objective, assigneeId, ...values }) => {
    const input = {
      ...values,
      assigneeId: assigneeId || null,
      objectives: [objective, ...(campaign?.objectives.slice(1) ?? [])],
    };
    if (campaign) actions.updateCampaign(campaign.id, input);
    else actions.createCampaign(input);
    toast.success(campaign ? "Campaign updated" : "Campaign created");
    onDone();
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Campaign name" className="sm:col-span-2" error={errors.name?.message}>
        {(a) => <Input {...a} {...register("name")} />}
      </Field>
      <Field label="Client" error={errors.clientId?.message}>
        {(a) => (
          <Select {...a} {...register("clientId")}>
            <option value="">Choose a client</option>
            {data.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Team member">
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
      <Field label="Campaign type">
        {(a) => (
          <Select {...a} {...register("type")}>
            {SERVICES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Platform" error={errors.platform?.message}>
        {(a) => <Input {...a} {...register("platform")} />}
      </Field>
      <Field label="Status">
        {(a) => (
          <Select {...a} {...register("status")}>
            {CAMPAIGN_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={`Monthly budget (${currencyCode()})`} error={errors.budget?.message}>
        {(a) => (
          <Input {...a} type="number" step={100} {...register("budget", { valueAsNumber: true })} />
        )}
      </Field>
      <Field label="Start date" error={errors.startDate?.message}>
        {(a) => <Input {...a} type="date" {...register("startDate")} />}
      </Field>
      <Field label="End date" error={errors.endDate?.message}>
        {(a) => <Input {...a} type="date" {...register("endDate")} />}
      </Field>
      <Field label="Objective" className="sm:col-span-2" error={errors.objective?.message}>
        {(a) => <Textarea {...a} {...register("objective")} />}
      </Field>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="primary">
          {campaign ? "Save changes" : "Create campaign"}
        </Button>
      </div>
    </form>
  );
}
