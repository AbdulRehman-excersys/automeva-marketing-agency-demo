"use client";

import { currencyCode } from "@/lib/format";
import { sampleClient } from "@/domain/logic/samples";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ChoiceGroup, Field, Input } from "@/components/ui/form";
import { newClientSchema } from "@/domain/schemas";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

type Values = z.infer<typeof newClientSchema>;

const EMPTY: Values = {
  company: "",
  industry: "",
  location: "",
  contactName: "",
  contactEmail: "",
  services: [],
  monthlyRetainer: 4000,
};

export function NewClientDialog({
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
      title="Sign a new client"
      description="Creates the client and starts onboarding."
    >
      <NewClientForm onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}

function NewClientForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const { services } = useData().settings;
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(newClientSchema), defaultValues: EMPTY });

  const submit = handleSubmit((values) => {
    const id = actions.signClient(values);
    onDone();
    if (!id) return;
    toast.success(`${values.company} added`, {
      action: { label: "Start onboarding", onClick: () => router.push(`/onboarding/${id}`) },
    });
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Company name" error={errors.company?.message}>
        {(a) => <Input {...a} {...register("company")} />}
      </Field>
      <Field label="Industry" error={errors.industry?.message}>
        {(a) => <Input {...a} {...register("industry")} />}
      </Field>
      <Field label="Location" error={errors.location?.message}>
        {(a) => <Input {...a} {...register("location")} />}
      </Field>
      <Field label={`Monthly retainer (${currencyCode()})`} error={errors.monthlyRetainer?.message}>
        {(a) => (
          <Input
            {...a}
            type="number"
            step={100}
            {...register("monthlyRetainer", { valueAsNumber: true })}
          />
        )}
      </Field>
      <Field label="Primary contact" error={errors.contactName?.message}>
        {(a) => <Input {...a} {...register("contactName")} />}
      </Field>
      <Field label="Contact email" error={errors.contactEmail?.message}>
        {(a) => <Input {...a} type="email" {...register("contactEmail")} />}
      </Field>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="services"
          render={({ field }) => (
            <ChoiceGroup
              label="Services"
              options={services}
              value={field.value}
              onChange={field.onChange}
              error={errors.services?.message}
            />
          )}
        />
      </div>
      <div className="flex flex-wrap justify-between gap-2 sm:col-span-2">
        <Button variant="ghost" onClick={() => reset(sampleClient(services))}>
          Use sample client
        </Button>
        <Button type="submit" variant="primary">
          Sign client
        </Button>
      </div>
    </form>
  );
}
