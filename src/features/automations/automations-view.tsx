"use client";

import { ArrowDown, Check, History, Info, Loader2, Play, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import type { Automation, AutomationRun } from "@/domain/types";
import { formatDate, timeAgo } from "@/lib/format";
import { actions } from "@/store/actions";
import { useFlash } from "@/hooks/use-flash";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import { useAppStore, useData } from "@/store/app-store";

function Flow({ automation }: { automation: Automation }) {
  return (
    <ol className="space-y-1">
      <li className="flex items-center gap-2 rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-[13px] font-medium">
        <Zap aria-hidden className="size-4 text-accent" />
        When: {automation.triggerLabel}
      </li>
      {automation.actions.map((action, index) => (
        <li key={action}>
          <ArrowDown aria-hidden className="mx-auto my-0.5 size-3.5 text-faint" />
          <div className="rounded-lg border px-3 py-2 text-[13px]">
            <span className="mr-2 text-faint">{index + 1}</span>
            {action}
          </div>
        </li>
      ))}
    </ol>
  );
}

function RunList({ runs }: { runs: AutomationRun[] }) {
  if (!runs.length)
    return (
      <EmptyState
        icon={History}
        title="No runs yet"
        description="Run the workflow to create its first history entry."
      />
    );
  return (
    <ul className="divide-y">
      {runs.map((run) => (
        <li key={run.id} className="py-3">
          <div className="flex items-center justify-between gap-2">
            <StatusBadge status={run.result} />
            <span className="text-xs text-faint">
              {formatDate(run.at)} · {timeAgo(run.at)} · {run.manual ? "Manual" : "Triggered"}
            </span>
          </div>
          <p className="mt-1 text-[13px]">{run.detail}</p>
        </li>
      ))}
    </ul>
  );
}

const STEP_MS = 450;

/** Plays the workflow one action at a time, then applies it to the demo data. */
function AutomationCard({
  automation,
  lastRun,
  onInspect,
}: {
  automation: Automation;
  lastRun: AutomationRun | undefined;
  onInspect: () => void;
}) {
  const reduced = useReducedMotion();
  /** Index of the action in progress, or null when idle. */
  const [step, setStep] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const flash = useFlash(lastRun?.id ?? "");
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const running = step !== null;

  const finish = () => {
    actions.runAutomation(automation.id);
    const latest = useAppStore
      .getState()
      .data?.runs.find((item) => item.automationId === automation.id);
    toast[latest?.result === "Success" ? "success" : "info"](
      `${automation.name}: ${latest?.detail ?? "finished"}`,
    );
    setStep(null);
  };

  const advance = (index: number) => {
    setStep(index);
    timer.current = window.setTimeout(
      () => (index + 1 < automation.actions.length ? advance(index + 1) : finish()),
      reduced ? 0 : STEP_MS,
    );
  };

  return (
    <Card
      className={cn(
        "flex h-full flex-col p-4 transition-[border-color,box-shadow] duration-300",
        running && "border-accent shadow-raised",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold">{automation.name}</h2>
        <Switch
          aria-label={`Enable ${automation.name}`}
          checked={automation.enabled}
          onCheckedChange={(value) => {
            actions.toggleAutomation(automation.id, value);
            toast.success(`${automation.name} ${value ? "enabled" : "disabled"}`);
          }}
        />
      </div>
      <p className="mt-1 text-xs text-faint">
        {automation.enabled ? "Enabled" : "Disabled"}, when: {automation.triggerLabel.toLowerCase()}
      </p>
      <ol className="mt-3 flex-1 space-y-2">
        {automation.actions.map((action, index) => {
          const done = running && index < step;
          const current = step === index;
          return (
            <li key={action} className="flex items-start gap-2.5 text-[13px]">
              <span
                className={cn(
                  "mt-px flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors duration-200",
                  done
                    ? "border-accent bg-accent text-white"
                    : current
                      ? "border-accent text-accent"
                      : "border-line-strong text-faint",
                )}
              >
                {done ? (
                  <Check aria-hidden className="size-3" />
                ) : current ? (
                  <Loader2 aria-hidden className="size-3 animate-spin" />
                ) : (
                  index + 1
                )}
              </span>
              <span className={current ? "font-medium" : "text-muted"}>{action}</span>
            </li>
          );
        })}
      </ol>
      <p
        role="status"
        className={cn("mt-3 rounded-lg bg-subtle px-3 py-2 text-xs", flash && "animate-flash")}
      >
        {running
          ? "Running the simulated workflow…"
          : lastRun
            ? `Last run ${timeAgo(lastRun.at).toLowerCase()}: ${lastRun.detail}`
            : "Not run yet"}
      </p>
      <div className="mt-3 flex gap-2 border-t pt-3">
        <Button size="sm" disabled={running} onClick={() => advance(0)}>
          <Play />
          {running ? "Running…" : "Run now"}
        </Button>
        <Button size="sm" variant="ghost" onClick={onInspect}>
          <History />
          Steps and history
        </Button>
      </div>
    </Card>
  );
}

export function AutomationsView() {
  const data = useData();
  const [inspecting, setInspecting] = useState<string | null>(null);
  const inspected = data.automations.find((item) => item.id === inspecting);

  return (
    <>
      <PageHeader
        title="Automation Center"
        description={`${data.automations.filter((a) => a.enabled).length} of ${data.automations.length} workflows enabled`}
      />
      <p className="mb-4 flex gap-2 rounded-lg bg-info-soft px-3 py-2.5 text-[13px] text-info">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
        Workflows are simulated. They change data in this browser only and are not connected to any
        external system.
      </p>
      <ul className="stagger grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data.automations.map((automation) => (
          <li key={automation.id}>
            <AutomationCard
              automation={automation}
              lastRun={data.runs.find((item) => item.automationId === automation.id)}
              onInspect={() => setInspecting(automation.id)}
            />
          </li>
        ))}
      </ul>
      <Dialog
        variant="drawer"
        open={Boolean(inspected)}
        onOpenChange={(open) => !open && setInspecting(null)}
        title={inspected?.name ?? "Workflow"}
        description="Workflow steps and execution history (simulated)"
      >
        {inspected && (
          <>
            <Flow automation={inspected} />
            <h3 className="mt-6 mb-1 border-t pt-4 text-sm font-semibold">Execution history</h3>
            <RunList runs={data.runs.filter((item) => item.automationId === inspected.id)} />
          </>
        )}
      </Dialog>
    </>
  );
}
