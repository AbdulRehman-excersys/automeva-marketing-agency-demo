"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Generating } from "@/components/shared/generating";
import { Badge, StatusBadge } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { defaultCtx } from "@/domain/context";
import { ONBOARDING_STEPS, SECTION_STEPS } from "@/domain/logic/onboarding";
import { planTasks } from "@/domain/logic/tasks";
import type { Onboarding, OnboardingBrief } from "@/domain/types";
import { formatDate, formatDue } from "@/lib/format";
import { cn } from "@/lib/utils";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

function BriefSection({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-1.5 text-[13px] font-semibold">{title}</h3>
      <ul className="list-disc space-y-1 pl-4 text-[13px] text-muted marker:text-ai">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function BriefDocument({
  brief,
  reveal = false,
}: {
  brief: OnboardingBrief;
  /** Sections arrive one by one, right after generation. */
  reveal?: boolean;
}) {
  return (
    <article
      className={cn(
        "space-y-4 rounded-xl border border-ai/25 bg-ai-soft/40 p-4",
        reveal && "stagger",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="ai">
          <Sparkles className="size-3" />
          AI-generated brief (simulated)
        </Badge>
        <span className="text-xs text-faint">{formatDate(brief.generatedAt)}</span>
      </div>
      <p>{brief.overview}</p>
      <BriefSection title="Business goals" items={brief.goals} />
      <BriefSection title="Audience" items={[brief.audience]} />
      <BriefSection title="Recommended approach" items={brief.approach} />
      <BriefSection title="Open questions for the client" items={brief.openQuestions} />
    </article>
  );
}

export function BriefStep({ record }: { record: Onboarding }) {
  const [generating, setGenerating] = useState(false);
  const [reveal, setReveal] = useState(false);
  const missing = SECTION_STEPS.filter((section) => !record.completedSections.includes(section));

  if (generating) {
    return (
      <Generating
        title="Preparing the onboarding brief"
        stages={[
          "Reading the collected answers",
          "Structuring goals and audience",
          "Drafting the recommended approach",
          "Listing open questions",
        ]}
        onDone={() => {
          actions.generateBrief(record.clientId);
          setReveal(true);
          setGenerating(false);
        }}
      />
    );
  }
  return (
    <>
      <div className="border-b px-5 py-4">
        <h2 className="text-base font-semibold">AI onboarding brief</h2>
        <p className="text-[13px] text-muted">
          Turns the answers into one structured summary the whole team can use.
        </p>
      </div>
      <div className="p-5">
        {record.brief ? (
          <BriefDocument brief={record.brief} reveal={reveal} />
        ) : missing.length ? (
          <div className="rounded-lg bg-warn-soft p-4 text-[13px] text-warn">
            <p className="font-medium">Complete these steps first:</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {missing.map((section) => {
                const index = SECTION_STEPS.indexOf(section);
                return (
                  <li key={section}>
                    <Button
                      size="sm"
                      onClick={() => actions.setOnboardingStep(record.clientId, index)}
                    >
                      {ONBOARDING_STEPS[index]!.title}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="mb-4 text-muted">
              All information is collected. Generate the brief when you are ready.
            </p>
            <Button data-tour="onboarding-next" variant="ai" onClick={() => setGenerating(true)}>
              <Sparkles />
              Generate brief
            </Button>
          </div>
        )}
      </div>
      <div className="sticky bottom-(--presenter-h) z-10 flex justify-between gap-2 rounded-b-xl border-t bg-surface px-5 py-3 flex-wrap">
        <Button onClick={() => actions.setOnboardingStep(record.clientId, 7)}>
          <ArrowLeft />
          Back
        </Button>
        {record.brief && (
          <div className="flex gap-2">
            <Button onClick={() => setGenerating(true)}>Regenerate</Button>
            <Button
              data-tour="onboarding-next"
              variant="primary"
              onClick={() => actions.setOnboardingStep(record.clientId, 9)}
            >
              Review initial tasks
              <ArrowRight />
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

export function TasksStep({ record }: { record: Onboarding }) {
  const data = useData();
  const automation = data.automations.find((item) => item.trigger === "onboarding.completed");
  const preview = planTasks(data, defaultCtx, {
    id: "preview",
    clientId: record.clientId,
    name: record.data.campaign.name,
    type: record.data.campaign.type,
    platform: "",
    status: "Planning",
    budget: record.data.campaign.budget,
    startDate: record.data.campaign.launchDate,
    endDate: record.data.campaign.launchDate,
    assigneeId: null,
    objectives: [],
  });

  return (
    <>
      <div className="border-b px-5 py-4">
        <h2 className="text-base font-semibold">Initial project tasks</h2>
        <p className="text-[13px] text-muted">
          Finishing creates the client workspace and the first campaign.
        </p>
      </div>
      <div className="p-5">
        <p className="mb-3 rounded-lg bg-subtle px-3 py-2.5 text-[13px] text-muted">
          {automation?.enabled ? (
            <>
              The <strong className="text-ink">{automation.name}</strong> automation will create
              these tasks.
            </>
          ) : (
            <>
              The task automation is switched off, so no tasks will be created automatically.{" "}
              <Link className="font-medium underline" href="/automations">
                Review automations
              </Link>
            </>
          )}
        </p>
        <ul className="divide-y rounded-lg border">
          {preview.map((task) => (
            <li
              key={task.title}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5"
            >
              <span className="min-w-0 flex-1 basis-52 text-[13px] font-medium">{task.title}</span>
              <span className="text-xs text-faint">
                Due {formatDue(task.dueDate).toLowerCase()}
              </span>
              <StatusBadge status={task.priority} />
            </li>
          ))}
        </ul>
      </div>
      <div className="sticky bottom-(--presenter-h) z-10 flex justify-between gap-2 rounded-b-xl border-t bg-surface px-5 py-3">
        <Button onClick={() => actions.setOnboardingStep(record.clientId, 8)}>
          <ArrowLeft />
          Back
        </Button>
        <Button
          data-tour="onboarding-next"
          variant="primary"
          disabled={!record.brief}
          onClick={() => {
            actions.completeOnboarding(record.clientId);
            toast.success("Onboarding complete");
          }}
        >
          <CheckCircle2 />
          Finish onboarding
        </Button>
      </div>
    </>
  );
}

export function CompletionSummary({ record }: { record: Onboarding }) {
  const data = useData();
  const campaign = data.campaigns.find((item) => item.clientId === record.clientId);
  const tasks = data.tasks.filter((item) => item.clientId === record.clientId);
  const manager = data.team.find((item) => item.id === record.data.team.accountManagerId);
  const created = [
    { label: "Client workspace", detail: record.data.company.name },
    { label: "Account manager", detail: manager?.name ?? "Unassigned" },
    { label: "First campaign", detail: campaign?.name ?? "None" },
    { label: "Delivery plan", detail: `${tasks.length} tasks` },
  ];
  return (
    <div className="animate-rise p-5">
      <div className="mb-4 rounded-xl bg-accent-soft p-4">
        <div className="flex gap-3">
          <CheckCircle2 aria-hidden className="size-6 shrink-0 animate-pop-in text-accent" />
          <div>
            <h2 className="text-base font-semibold">
              {record.data.company.name} is ready to deliver
            </h2>
            <p className="text-[13px] text-muted">Finishing onboarding created the following.</p>
          </div>
        </div>
        <ul className="stagger mt-3 grid gap-2 sm:grid-cols-2">
          {created.map((item) => (
            <li key={item.label} className="rounded-lg bg-surface px-3 py-2">
              <span className="block text-xs text-faint">{item.label}</span>
              <span className="block text-[13px] font-medium">{item.detail}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {tasks.length === 0 && campaign && (
          <Button variant="primary" onClick={() => actions.createPlannedTasks(campaign.id)}>
            Create tasks now
          </Button>
        )}
        {tasks.length > 0 && (
          <Button asChild variant="primary">
            <Link href={`/tasks?client=${record.clientId}`}>
              Assign tasks
              <ArrowRight />
            </Link>
          </Button>
        )}
        {campaign && (
          <Button asChild>
            <Link href={`/campaigns/${campaign.id}`}>Open campaign</Link>
          </Button>
        )}
        <Button asChild>
          <Link href={`/clients/${record.clientId}`}>Open client workspace</Link>
        </Button>
      </div>
      {record.brief && <BriefDocument brief={record.brief} />}
    </div>
  );
}
