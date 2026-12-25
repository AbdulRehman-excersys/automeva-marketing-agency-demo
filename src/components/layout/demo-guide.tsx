"use client";

import { ArrowRight, Check, Crosshair, Play, Presentation, X, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Progress } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SEED_CLIENT_IDS } from "@/data/seed";
import { guideSteps } from "@/domain/logic/demo-guide";
import { setLocalFlag, UI_FLAGS, useLocalFlag } from "@/hooks/use-local-flag";
import { spotlight } from "@/lib/spotlight";
import { cn } from "@/lib/utils";
import { useData } from "@/store/app-store";
import { runDemoStep } from "@/store/demo-run";

function useGuide() {
  const steps = guideSteps(useData(), SEED_CLIENT_IDS);
  const done = steps.filter((step) => step.done).length;
  const next = steps.findIndex((step) => !step.done);
  return { steps, done, next };
}

export function DemoGuide() {
  const [open, setOpen] = useState(false);
  const { steps, done, next } = useGuide();

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Presentation />
        <span className="max-sm:sr-only">Demo guide</span>
        <span className="text-faint tabular-nums">
          {done}/{steps.length}
        </span>
      </Button>
      <Dialog
        variant="drawer"
        open={open}
        onOpenChange={setOpen}
        title="Demo guide"
        description="A 5–7 minute walkthrough. Steps tick off as the work happens."
      >
        <Progress value={(done / steps.length) * 100} label="Demo progress" />
        <Button
          className="mt-4 w-full"
          onClick={() => {
            setLocalFlag(UI_FLAGS.touring, true);
            setOpen(false);
          }}
        >
          <Play />
          Show the next step on screen
        </Button>
        <ol className="mt-4 space-y-1">
          {steps.map((step, index) => (
            <li key={step.label}>
              <Link
                href={step.href}
                onClick={() => {
                  setOpen(false);
                  spotlight(step.target);
                }}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors",
                  index === next
                    ? "border-accent bg-accent-soft"
                    : "border-transparent hover:bg-subtle",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    step.done ? "bg-accent text-white" : "border border-line-strong text-muted",
                  )}
                >
                  {step.done ? <Check aria-label="Done" className="size-3.5" /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-[13px]",
                      step.done && "text-faint",
                      index === next && "font-medium",
                    )}
                  >
                    {step.label}
                  </span>
                  {index === next && <span className="block text-xs text-muted">{step.note}</span>}
                </span>
                <ArrowRight aria-hidden className="ml-auto size-4 shrink-0 text-faint" />
              </Link>
            </li>
          ))}
        </ol>
      </Dialog>
    </>
  );
}

/** Whether the current URL already shows what `href` points at. */
export function useIsOpen() {
  const pathname = usePathname();
  const params = useSearchParams();
  return (href: string) => {
    const [path, query] = href.split("?");
    return (
      path === pathname &&
      [...new URLSearchParams(query)].every(([key, value]) => params.get(key) === value)
    );
  };
}

/**
 * Optional on-screen cue for presenters. "Go" opens the step's screen and rings the control;
 * once there, the same button performs the step, so the storyline can never stall.
 */
export function PresenterBar() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}

function Bar() {
  const [touring, setTouring] = useLocalFlag(UI_FLAGS.touring);
  const { steps, done, next } = useGuide();
  const router = useRouter();
  const isOpen = useIsOpen();
  if (!touring) return null;
  const step = steps[next];
  const here = step ? isOpen(step.href) : false;

  const go = () => {
    if (!step) return;
    if (!here) {
      router.push(step.href);
      spotlight(step.target);
      return;
    }
    const href = runDemoStep(step.id);
    if (!href) return;
    if (!isOpen(href)) router.push(href);
  };

  return (
    <aside
      aria-label="Guided demo"
      className="sticky bottom-0 z-20 border-t border-white/10 bg-pine-950 text-white shadow-pop"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-white/10">
        <span
          className="block h-full bg-mint transition-[width] duration-500 ease-out-soft"
          style={{ width: `${(done / steps.length) * 100}%` }}
        />
      </span>
      <div className="mx-auto flex h-14 max-w-[1320px] items-center gap-2 px-3 sm:gap-3 sm:px-6">
        <span className="shrink-0 rounded-md bg-mint px-2 py-0.5 text-xs font-semibold text-pine-950 tabular-nums">
          {step ? `${next + 1}/${steps.length}` : `${done}/${steps.length}`}
        </span>
        <div key={next} className="min-w-0 flex-1 animate-rise" aria-live="polite">
          <p className="truncate text-[13px] font-semibold">
            {step ? step.label : "Walkthrough complete"}
          </p>
          <p className="truncate text-xs text-white/70 max-sm:hidden">
            {step ? step.note : "Reset the demo to run it again from the start."}
          </p>
        </div>
        {step && here && (
          <button
            type="button"
            aria-label="Point to the control"
            title="Point to the control"
            onClick={() => spotlight(step.target)}
            className="rounded-md p-1.5 text-white/70 hover:bg-pine-800 hover:text-white focus-visible:outline-mint max-sm:hidden"
          >
            <Crosshair className="size-4" />
          </button>
        )}
        {step && (
          <Button size="sm" variant="secondary" onClick={go} className="shrink-0">
            {here && <Zap />}
            {here ? step.action : "Go"}
            {!here && <ArrowRight />}
          </Button>
        )}
        <button
          type="button"
          aria-label="Hide guided demo"
          onClick={() => setTouring(false)}
          className="rounded-md p-1.5 text-white/70 hover:bg-pine-800 hover:text-white focus-visible:outline-mint"
        >
          <X className="size-4" />
        </button>
      </div>
    </aside>
  );
}
