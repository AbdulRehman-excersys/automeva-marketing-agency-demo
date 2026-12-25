"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { useIsOpen } from "@/components/layout/demo-guide";
import { Button } from "@/components/ui/button";
import { journeyOf, STAGES, type NextAction } from "@/domain/logic/journey";
import { spotlight } from "@/lib/spotlight";
import { cn } from "@/lib/utils";
import { useData } from "@/store/app-store";

/** The client line: one connected track from signing to approval. */
export function ClientLine({ reached, label }: { reached: number; label: string }) {
  return (
    <ol aria-label={label} className="flex w-full">
      {STAGES.map((stage, index) => {
        const done = index < reached;
        const current = index === reached;
        return (
          <li
            key={stage.id}
            aria-current={current ? "step" : undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center gap-2"
          >
            {index > 0 && (
              <span
                aria-hidden
                className="absolute top-[11px] right-1/2 h-0.5 w-full overflow-hidden bg-line"
              >
                <span
                  className={cn(
                    "block h-full origin-left bg-accent transition-transform duration-500 ease-out-soft",
                    done ? "scale-x-100" : "scale-x-0",
                  )}
                  style={{ transitionDelay: `${index * 60}ms` }}
                />
              </span>
            )}
            <span
              className={cn(
                "relative z-10 flex size-6 items-center justify-center rounded-full border-2 text-[11px] font-semibold transition-colors duration-300",
                done
                  ? "border-accent bg-accent text-white"
                  : current
                    ? "animate-ping-once border-accent bg-surface text-accent"
                    : "border-line-strong bg-surface text-faint",
              )}
            >
              {done ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <span
              className={cn(
                "text-center text-xs",
                done ? "text-ink" : current ? "font-semibold text-accent" : "text-faint",
                !current && "max-sm:sr-only",
              )}
            >
              {stage.label}
              {done && <span className="sr-only">, done</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Opens the screen for the next action, or points at its control when already there. */
function NextButton({ label, href, target }: NextAction) {
  const isOpen = useIsOpen();
  if (isOpen(href))
    return (
      <Button variant="primary" size="sm" onClick={() => spotlight(target)}>
        {label}
        <ArrowRight />
      </Button>
    );
  return (
    <Button asChild variant="primary" size="sm">
      <Link href={href} onClick={() => spotlight(target)}>
        {label}
        <ArrowRight />
      </Link>
    </Button>
  );
}

/** Client line plus the one thing to do next. */
export function JourneyPanel({
  clientId,
  title,
  className,
}: {
  clientId: string;
  title?: string;
  className?: string;
}) {
  const data = useData();
  const client = data.clients.find((item) => item.id === clientId);
  if (!client) return null;
  const journey = journeyOf(data, clientId);

  return (
    <section
      data-tour="client-line"
      aria-label={`${client.company} progress`}
      className={cn("rounded-xl border bg-surface p-4 shadow-raised", className)}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{title ?? `Where ${client.company} stands`}</h2>
          <p className="text-[13px] text-muted">
            {journey.next
              ? `Next: ${journey.next.hint.toLowerCase()}.`
              : "First report approved. This client is in steady delivery."}
          </p>
        </div>
        {journey.next && (
          <Suspense fallback={null}>
            <NextButton {...journey.next} />
          </Suspense>
        )}
      </div>
      <ClientLine reached={journey.reached} label={`${client.company}: client line`} />
    </section>
  );
}
