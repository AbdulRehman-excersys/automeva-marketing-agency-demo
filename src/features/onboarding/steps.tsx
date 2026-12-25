"use client";

import { currencyCode } from "@/lib/format";
import { Info } from "lucide-react";
import { Controller } from "react-hook-form";
import { ChoiceGroup, Field, Input, Select, Textarea } from "@/components/ui/form";
import { SERVICES, type ClientAsset, type Onboarding } from "@/domain/types";
import { useData } from "@/store/app-store";
import { StepFrame } from "./step-frame";
import { useStepForm } from "./use-step-form";

export interface StepProps {
  record: Onboarding;
  onBack?: () => void;
}

const GOALS = [
  "Grow online sales",
  "Generate qualified leads",
  "Build brand awareness",
  "Increase bookings",
  "Improve customer retention",
  "Grow organic traffic",
];
const ASSETS: ClientAsset["kind"][] = ["Logo", "Brand guidelines", "Photography", "Copy", "Video"];
const grid = "grid gap-4 sm:grid-cols-2";

export function CompanyStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("company", record);
  const {
    register,
    formState: { errors },
  } = form;
  return (
    <StepFrame
      title="Company information"
      description="Confirm what we already know from the signed agreement."
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <div className={grid}>
        <Field label="Company name" error={errors.name?.message}>
          {(a) => <Input {...a} {...register("name")} />}
        </Field>
        <Field label="Industry" error={errors.industry?.message}>
          {(a) => <Input {...a} {...register("industry")} />}
        </Field>
        <Field label="Website" error={errors.website?.message}>
          {(a) => <Input {...a} {...register("website")} />}
        </Field>
        <Field label="Location" error={errors.location?.message}>
          {(a) => <Input {...a} {...register("location")} />}
        </Field>
        <Field label="Primary contact" error={errors.contactName?.message}>
          {(a) => <Input {...a} {...register("contactName")} />}
        </Field>
        <Field label="Contact role" error={errors.contactRole?.message}>
          {(a) => <Input {...a} {...register("contactRole")} />}
        </Field>
        <Field label="Email" error={errors.contactEmail?.message}>
          {(a) => <Input {...a} type="email" {...register("contactEmail")} />}
        </Field>
        <Field label="Phone (optional)">
          {(a) => <Input {...a} {...register("contactPhone")} />}
        </Field>
      </div>
    </StepFrame>
  );
}

export function GoalsStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("goals", record);
  const {
    register,
    control,
    formState: { errors },
  } = form;
  return (
    <StepFrame
      title="Business goals"
      description="What is the client trying to achieve?"
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <Controller
        control={control}
        name="primary"
        render={({ field }) => (
          <ChoiceGroup
            label="Primary goals"
            options={GOALS}
            value={field.value}
            onChange={field.onChange}
            error={errors.primary?.message}
          />
        )}
      />
      <Field
        label="What does success look like in six months?"
        error={errors.successLooksLike?.message}
      >
        {(a) => <Textarea {...a} {...register("successLooksLike")} />}
      </Field>
    </StepFrame>
  );
}

export function ServicesStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("services", record);
  const {
    register,
    control,
    formState: { errors },
  } = form;
  const offered = useData().settings.services;
  const options = SERVICES.filter(
    (s) => offered.includes(s) || record.data.services.selected.includes(s),
  );
  return (
    <StepFrame
      title="Marketing services"
      description="Select what is included in the engagement."
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <Controller
        control={control}
        name="selected"
        render={({ field }) => (
          <ChoiceGroup
            label="Services"
            options={options}
            value={field.value}
            onChange={field.onChange}
            error={errors.selected?.message}
          />
        )}
      />
      <Field
        label={`Monthly retainer (${currencyCode()})`}
        className="sm:max-w-64"
        error={errors.monthlyRetainer?.message}
      >
        {(a) => (
          <Input
            {...a}
            type="number"
            step={100}
            {...register("monthlyRetainer", { valueAsNumber: true })}
          />
        )}
      </Field>
    </StepFrame>
  );
}

export function AudienceStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("audience", record);
  const {
    register,
    formState: { errors },
  } = form;
  return (
    <StepFrame
      title="Target audience"
      description="Who should the marketing reach?"
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <Field label="Ideal customer" error={errors.description?.message}>
        {(a) => <Textarea {...a} {...register("description")} />}
      </Field>
      <div className={grid}>
        <Field label="Target locations" error={errors.locations?.message}>
          {(a) => <Input {...a} {...register("locations")} />}
        </Field>
        <Field label="Age range" error={errors.ageRange?.message}>
          {(a) => (
            <Select {...a} {...register("ageRange")}>
              {["18-24", "25-44", "35-54", "45-64", "All adults"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Customer pain points" error={errors.painPoints?.message}>
        {(a) => <Textarea {...a} {...register("painPoints")} />}
      </Field>
    </StepFrame>
  );
}

export function AssetsStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("assets", record);
  const {
    register,
    control,
    formState: { errors },
  } = form;
  return (
    <StepFrame
      title="Brand assets"
      description="Mark what has been received. No files are uploaded in this demo."
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <Controller
        control={control}
        name="received"
        render={({ field }) => (
          <ChoiceGroup
            label="Assets received"
            options={ASSETS}
            value={field.value}
            onChange={field.onChange}
            error={errors.received?.message}
          />
        )}
      />
      <Field label="Tone of voice" error={errors.toneOfVoice?.message}>
        {(a) => <Input {...a} {...register("toneOfVoice")} />}
      </Field>
    </StepFrame>
  );
}

export function AccountsStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("accounts", record);
  const {
    register,
    formState: { errors },
  } = form;
  return (
    <StepFrame
      title="Social and advertising accounts"
      description="Record references only."
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <p className="flex gap-2 rounded-lg bg-info-soft px-3 py-2.5 text-[13px] text-info">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
        Demo placeholders. Nothing is connected. Never enter passwords or access tokens.
      </p>
      <Field label="Social handles" error={errors.handles?.message}>
        {(a) => <Input {...a} {...register("handles")} />}
      </Field>
      <Field label="Advertising account references (optional)">
        {(a) => <Input {...a} {...register("adAccountRefs")} />}
      </Field>
      <label className="flex items-center gap-2 text-[13px]">
        <input type="checkbox" {...register("accessConfirmed")} />
        Client has confirmed they will grant platform access
      </label>
    </StepFrame>
  );
}

export function CampaignStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("campaign", record);
  const {
    register,
    formState: { errors },
  } = form;
  return (
    <StepFrame
      title="Campaign objectives"
      description="Define the first campaign to launch."
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <div className={grid}>
        <Field label="Campaign name" error={errors.name?.message}>
          {(a) => <Input {...a} {...register("name")} />}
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
        <Field label={`Monthly media budget (${currencyCode()})`} error={errors.budget?.message}>
          {(a) => (
            <Input
              {...a}
              type="number"
              step={100}
              {...register("budget", { valueAsNumber: true })}
            />
          )}
        </Field>
        <Field label="Target launch date" error={errors.launchDate?.message}>
          {(a) => <Input {...a} type="date" {...register("launchDate")} />}
        </Field>
      </div>
      <Field label="Primary objective" error={errors.objective?.message}>
        {(a) => <Textarea {...a} {...register("objective")} />}
      </Field>
    </StepFrame>
  );
}

export function TeamStep({ record, onBack }: StepProps) {
  const { form, submit, fillSample } = useStepForm("team", record);
  const {
    register,
    formState: { errors },
  } = form;
  const { team, clients } = useData();
  return (
    <StepFrame
      title="Account manager"
      description="Choose who owns the relationship."
      onSubmit={submit}
      onSample={fillSample}
      onBack={onBack}
    >
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Account manager</legend>
        {team.map((member) => (
          <label
            key={member.id}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-line-strong p-3 has-checked:border-accent has-checked:bg-accent-soft"
          >
            <input type="radio" value={member.id} {...register("accountManagerId")} />
            <span>
              <span className="block text-[13px] font-medium">{member.name}</span>
              <span className="text-xs text-faint">
                {member.role} · {clients.filter((c) => c.accountManagerId === member.id).length}{" "}
                clients · {member.status}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      {errors.accountManagerId && (
        <p className="text-xs text-bad">{errors.accountManagerId.message}</p>
      )}
    </StepFrame>
  );
}
