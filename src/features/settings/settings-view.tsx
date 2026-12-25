"use client";

import { Download } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Card, CardHeader, PageHeader, Person } from "@/components/shared/primitives";
import { RegionSelect } from "@/components/layout/region-select";
import { ResetDemoButton } from "@/components/layout/top-bar";
import { Button } from "@/components/ui/button";
import { Switch, Tabs } from "@/components/ui/controls";
import { Field, Input, Select } from "@/components/ui/form";
import { agencySchema } from "@/domain/schemas";
import {
  PRIORITIES,
  SERVICES,
  type Notification,
  type Priority,
  type Settings,
} from "@/domain/types";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

function ToggleRow({
  title,
  description,
  checked,
  onChange,
  disabled,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-[13px] font-medium">{title}</p>
        <p className="text-xs text-faint">{description}</p>
      </div>
      <Switch aria-label={title} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  );
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className="max-w-2xl">
      <CardHeader title={title} description={description} />
      <div className="p-4">{children}</div>
    </Card>
  );
}

function AgencyForm({ agency }: { agency: Settings["agency"] }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<z.infer<typeof agencySchema>>({
    resolver: zodResolver(agencySchema),
    defaultValues: agency,
  });
  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={handleSubmit((values) => {
        actions.updateSettings({ agency: values });
        reset(values);
        toast.success("Agency profile saved");
      })}
    >
      <Field label="Agency name" error={errors.name?.message}>
        {(a) => <Input {...a} {...register("name")} />}
      </Field>
      <Field label="Website" error={errors.website?.message}>
        {(a) => <Input {...a} {...register("website")} />}
      </Field>
      <Field label="City" error={errors.city?.message}>
        {(a) => <Input {...a} {...register("city")} />}
      </Field>
      <Field label="Contact email" error={errors.contactEmail?.message}>
        {(a) => <Input {...a} type="email" {...register("contactEmail")} />}
      </Field>
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" variant="primary" disabled={!isDirty}>
          Save profile
        </Button>
      </div>
    </form>
  );
}

const NOTIFICATIONS: Array<[Notification["category"], string, string]> = [
  ["onboarding", "New onboarding", "When a signed client's onboarding opens"],
  ["approvals", "Approvals", "When items are submitted or decided"],
  ["overdue", "Overdue tasks", "When the overdue automation runs"],
  ["launch", "Campaign launches", "When a campaign is scheduled"],
];

const PRIVACY = [
  [
    "Where data is kept",
    "only in this browser; all people and companies are fictional.",
    "a hosted database, with a choice of EU or US region.",
  ],
  ["Sign-in and roles", "none.", "single sign-on, two-step verification and role permissions."],
  [
    "GDPR requests",
    "you can download or reset the sample data.",
    "export and deletion per person, and a data processing agreement.",
  ],
  [
    "AI transparency",
    "generated text is labelled as simulated; no model is called.",
    "AI-written text stays labelled, with a person approving it before a client sees it.",
  ],
] as const;

function download(data: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "agencyflow-demo-data.json";
  link.click();
  URL.revokeObjectURL(url);
}

export function SettingsView() {
  const data = useData();
  const { settings } = data;
  const [tab, setTab] = useState("agency");

  return (
    <>
      <PageHeader
        title="Settings"
        description="Demo configuration. No sign-in, and no payments are taken."
        actions={<ResetDemoButton label />}
      />
      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: "agency", label: "Agency profile" },
          { value: "team", label: "Team members" },
          { value: "services", label: "Default services" },
          { value: "workflow", label: "Workflow" },
          { value: "notifications", label: "Notifications" },
          { value: "assistant", label: "AI assistant" },
          { value: "privacy", label: "Data and privacy" },
        ]}
      >
        {tab === "privacy" && (
          <Panel title="Data and privacy" description="What this demo does, and what is planned">
            <ul className="divide-y text-[13px]">
              {PRIVACY.map(([topic, today, planned]) => (
                <li key={topic} className="py-3 first:pt-0">
                  <p className="font-medium">{topic}</p>
                  <p className="text-muted">Demo: {today}</p>
                  <p className="text-faint">Planned for production: {planned}</p>
                </li>
              ))}
            </ul>
            <Button className="mt-3" onClick={() => download(data)}>
              <Download />
              Download demo data
            </Button>
          </Panel>
        )}
        {tab === "agency" && (
          <Panel title="Agency profile" description="Used in briefs and across the workspace">
            <AgencyForm agency={settings.agency} />
            <div className="mt-5 border-t pt-4">
              <p className="mb-1.5 text-[13px] font-medium">Region and currency</p>
              <RegionSelect />
              <p className="mt-1.5 text-xs text-faint">
                Changes the currency symbol and date style only. Sample amounts are not converted.
              </p>
            </div>
          </Panel>
        )}
        {tab === "team" && (
          <Panel title="Team members" description="Add and edit profiles on the Team screen">
            <ul className="divide-y">
              {data.team.map((m) => (
                <li
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[13px]"
                >
                  <Person name={m.name} detail={m.role} />
                  <span className="text-faint">{m.email}</span>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-3">
              <Link href="/team">Manage team</Link>
            </Button>
          </Panel>
        )}
        {tab === "services" && (
          <Panel title="Default services" description="Offered when signing and onboarding clients">
            <div className="divide-y">
              {SERVICES.map((service) => {
                const on = settings.services.includes(service);
                return (
                  <ToggleRow
                    key={service}
                    title={service}
                    description={on ? "Offered to new clients" : "Hidden from new clients"}
                    checked={on}
                    disabled={on && settings.services.length === 1}
                    onChange={(value) =>
                      actions.updateSettings({
                        services: SERVICES.filter((s) =>
                          s === service ? value : settings.services.includes(s),
                        ),
                      })
                    }
                  />
                );
              })}
            </div>
          </Panel>
        )}
        {tab === "workflow" && (
          <Panel title="Workflow preferences" description="Applied to newly created tasks">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Days before first task is due">
                {(a) => (
                  <Select
                    {...a}
                    value={settings.workflow.taskLeadDays}
                    onChange={(e) =>
                      actions.updateSettings({
                        workflow: { ...settings.workflow, taskLeadDays: Number(e.target.value) },
                      })
                    }
                  >
                    {[0, 1, 2, 3, 5, 7].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Default task priority">
                {(a) => (
                  <Select
                    {...a}
                    value={settings.workflow.defaultPriority}
                    onChange={(e) =>
                      actions.updateSettings({
                        workflow: {
                          ...settings.workflow,
                          defaultPriority: e.target.value as Priority,
                        },
                      })
                    }
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <p className="mt-4 text-xs text-faint">
              Changes save immediately. Automations are switched on and off in the{" "}
              <Link href="/automations" className="underline">
                Automation Center
              </Link>
              .
            </p>
          </Panel>
        )}
        {tab === "notifications" && (
          <Panel
            title="Notification settings"
            description="In-app only; no email or chat messages are sent"
          >
            <div className="divide-y">
              {NOTIFICATIONS.map(([key, title, description]) => (
                <ToggleRow
                  key={key}
                  title={title}
                  description={description}
                  checked={settings.notifications[key]}
                  onChange={(value) =>
                    actions.updateSettings({
                      notifications: { ...settings.notifications, [key]: value },
                    })
                  }
                />
              ))}
            </div>
          </Panel>
        )}
        {tab === "assistant" && (
          <Panel
            title="AI assistant configuration"
            description="Controls the simulated briefs and reports. No model is called."
          >
            <Field label="Level of detail">
              {(a) => (
                <Select
                  {...a}
                  value={settings.assistant.detail}
                  onChange={(e) =>
                    actions.updateSettings({
                      assistant: {
                        ...settings.assistant,
                        detail: e.target.value as Settings["assistant"]["detail"],
                      },
                    })
                  }
                >
                  <option>Concise</option>
                  <option>Detailed</option>
                </Select>
              )}
            </Field>
            <div className="mt-2">
              <ToggleRow
                title="Suggest next steps"
                description="Include recommendations in new reports"
                checked={settings.assistant.includeRecommendations}
                onChange={(value) =>
                  actions.updateSettings({
                    assistant: { ...settings.assistant, includeRecommendations: value },
                  })
                }
              />
            </div>
          </Panel>
        )}
      </Tabs>
    </>
  );
}
