"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { teamMemberSchema } from "@/domain/schemas";
import type { TeamMember } from "@/domain/types";
import { actions } from "@/store/actions";

type Values = z.infer<typeof teamMemberSchema>;

export function MemberDialog({
  open,
  onOpenChange,
  member,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member?: TeamMember;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={member ? `Edit ${member.name}` : "Add team member"}
      description="Demo profile only. No invitation is sent."
    >
      <MemberForm member={member} onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}

function MemberForm({ member, onDone }: { member?: TeamMember; onDone: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: member ?? { name: "", role: "", email: "", capacity: 6 },
  });
  const submit = handleSubmit((values) => {
    if (member) actions.updateTeamMember(member.id, values);
    else actions.addTeamMember(values);
    toast.success(member ? "Profile updated" : `${values.name} added`);
    onDone();
  });
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Name" error={errors.name?.message}>
        {(a) => <Input {...a} {...register("name")} />}
      </Field>
      <Field label="Role" error={errors.role?.message}>
        {(a) => <Input {...a} {...register("role")} />}
      </Field>
      <Field label="Email" error={errors.email?.message}>
        {(a) => <Input {...a} type="email" {...register("email")} />}
      </Field>
      <Field
        label="Task capacity"
        hint="Open tasks before overloaded"
        error={errors.capacity?.message}
      >
        {(a) => <Input {...a} type="number" {...register("capacity", { valueAsNumber: true })} />}
      </Field>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="primary">
          Save
        </Button>
      </div>
    </form>
  );
}
