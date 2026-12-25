"use client";

import { ArrowLeft, Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentType } from "react";
import { toast } from "sonner";
import { JourneyPanel } from "@/components/shared/journey";
import { Card, EmptyState, Progress } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { ONBOARDING_STEPS, progressOf, SECTION_STEPS } from "@/domain/logic/onboarding";
import type { Onboarding } from "@/domain/types";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";
import { BriefStep, CompletionSummary, TasksStep } from "./finish-steps";
import {
  AccountsStep,
  AssetsStep,
  AudienceStep,
  CampaignStep,
  CompanyStep,
  GoalsStep,
  ServicesStep,
  TeamStep,
  type StepProps,
} from "./steps";

const FORM_STEPS: ComponentType<StepProps>[] = [
  CompanyStep,
  GoalsStep,
  ServicesStep,
  AudienceStep,
  AssetsStep,
  AccountsStep,
  CampaignStep,
  TeamStep,
];

function isStepDone(record: Onboarding, index: number) {
  if (record.completedAt) return true;
  const section = SECTION_STEPS[index];
  if (section) return record.completedSections.includes(section);
  return index === 8 && Boolean(record.brief);
}

/** A step is reachable once every section before it has been completed. */
function isReachable(record: Onboarding, index: number) {
  return (
    SECTION_STEPS.slice(0, index).every((section) => record.completedSections.includes(section)) &&
    (index < 9 || Boolean(record.brief))
  );
}

function StepList({ record }: { record: Onboarding }) {
  return (
    <ol className="relative flex gap-1 overflow-x-auto p-2 lg:block lg:space-y-0.5">
      {ONBOARDING_STEPS.map((step, index) => {
        const done = isStepDone(record, index);
        const current = !record.completedAt && record.step === index;
        return (
          <li key={step.id} className="shrink-0">
            <button
              type="button"
              aria-current={current ? "step" : undefined}
              disabled={Boolean(record.completedAt) || !isReachable(record, index)}
              onClick={() => actions.setOnboardingStep(record.clientId, index)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left disabled:cursor-default",
                current ? "bg-accent-soft" : "enabled:hover:bg-subtle",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  done
                    ? "bg-accent text-white"
                    : current
                      ? "border-2 border-accent text-accent"
                      : "border border-line-strong text-faint",
                )}
              >
                {done ? <Check aria-label="Completed" className="size-3.5" /> : index + 1}
              </span>
              <span className={cn("whitespace-nowrap", !current && "max-lg:sr-only")}>
                <span className="block text-[13px] font-medium">{step.title}</span>
                <span className="text-xs text-faint max-lg:hidden">{step.hint}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function OnboardingWizard({ clientId }: { clientId: string }) {
  const data = useData();
  const router = useRouter();
  const client = data.clients.find((item) => item.id === clientId);
  const record = data.onboardings.find((item) => item.clientId === clientId);

  if (!client)
    return (
      <EmptyState
        icon={Sparkles}
        title="Client not found"
        description="It may have been removed by a demo reset."
        action={
          <Button asChild>
            <Link href="/onboarding">Back to onboarding</Link>
          </Button>
        }
      />
    );
  if (!record)
    return (
      <EmptyState
        icon={Sparkles}
        title={`Start onboarding ${client.company}`}
        description="Known company details are filled in for you."
        action={
          <Button
            data-tour="onboarding-next"
            variant="ai"
            onClick={() => actions.startOnboarding(clientId)}
          >
            Start onboarding
          </Button>
        }
      />
    );

  const progress = progressOf(record);
  const FormStep = FORM_STEPS[record.step];
  const onBack =
    record.step > 0 ? () => actions.setOnboardingStep(clientId, record.step - 1) : undefined;

  return (
    <>
      <Link
        href="/onboarding"
        className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Onboarding
      </Link>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">
            Onboarding {client.company}
          </h1>
          <p className="text-muted">
            Answers save automatically · last saved {timeAgo(record.updatedAt).toLowerCase()}
          </p>
        </div>
        {!record.completedAt && (
          <Button
            onClick={() => {
              toast.success("Progress saved. Resume any time.");
              router.push("/onboarding");
            }}
          >
            Save and exit
          </Button>
        )}
      </div>
      <div className="mb-4 flex items-center gap-3">
        <Progress value={progress} label="Onboarding progress" />
        <span className="text-[13px] font-medium tabular-nums">{progress}%</span>
      </div>
      {record.completedAt && <JourneyPanel clientId={clientId} className="mb-4" />}
      <div className="grid items-start gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <Card className="min-w-0">
          <StepList record={record} />
        </Card>
        <Card className="min-w-0">
          {record.completedAt ? (
            <CompletionSummary record={record} />
          ) : FormStep ? (
            <FormStep key={`${clientId}-${record.step}`} record={record} onBack={onBack} />
          ) : record.step === 8 ? (
            <BriefStep record={record} />
          ) : (
            <TasksStep record={record} />
          )}
        </Card>
      </div>
    </>
  );
}
