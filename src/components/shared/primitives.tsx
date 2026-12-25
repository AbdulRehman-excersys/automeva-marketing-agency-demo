"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section className={cn("rounded-xl border bg-surface shadow-card", className)} {...props} />
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-xs text-faint">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow}
        <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const TONES = {
  neutral: "bg-subtle text-muted",
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  info: "bg-info-soft text-info",
  ai: "bg-ai-soft text-ai",
};
export type Tone = keyof typeof TONES;

const STATUS_TONES: Record<string, Tone> = {
  Active: "good",
  Approved: "good",
  Done: "good",
  Available: "good",
  Success: "good",
  Onboarding: "info",
  Scheduled: "info",
  "In progress": "info",
  "In review": "ai",
  Pending: "warn",
  "Pending approval": "warn",
  Paused: "warn",
  Busy: "warn",
  High: "warn",
  "Revisions requested": "bad",
  Urgent: "bad",
  Churned: "bad",
  Paid: "good",
  Sent: "info",
  Overdue: "bad",
  "Awaiting client": "warn",
  Declined: "bad",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Status is always conveyed by text; the dot and colour are reinforcement. */
export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={STATUS_TONES[status] ?? "neutral"}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </Badge>
  );
}

export function SimulatedBadge({ label = "Simulated data" }: { label?: string }) {
  return (
    <Badge className="border border-dashed border-line-strong bg-transparent text-faint">
      {label}
    </Badge>
  );
}

const AVATAR_TINTS = [
  "bg-accent-soft text-accent",
  "bg-ai-soft text-ai",
  "bg-info-soft text-info",
  "bg-warn-soft text-warn",
  "bg-bad-soft text-bad",
];

export function Avatar({
  name,
  className,
  square,
}: {
  name: string;
  className?: string;
  square?: boolean;
}) {
  const tint =
    AVATAR_TINTS[
      [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % AVATAR_TINTS.length
    ];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center text-[11px] font-semibold",
        square ? "rounded-lg" : "rounded-full",
        tint,
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function Person({ name, detail }: { name: string | undefined; detail?: string }) {
  if (!name) return <span className="text-faint">Unassigned</span>;
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <Avatar name={name} className="size-6 text-[10px]" />
      <span>
        {name}
        {detail && <span className="block text-xs text-faint">{detail}</span>}
      </span>
    </span>
  );
}

export function Progress({
  value,
  label,
  tone = "accent",
}: {
  value: number;
  label: string;
  tone?: "accent" | "warn" | "bad";
}) {
  const colour = tone === "bad" ? "bg-bad" : tone === "warn" ? "bg-warn" : "bg-accent";
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-subtle"
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out-soft", colour)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-3 flex size-10 items-center justify-center rounded-lg border bg-subtle text-muted">
        <Icon className="size-5" />
      </span>
      <p className="font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export interface Metric {
  label: string;
  value: number;
  /** Turns the (animating) number into text. */
  format?: (value: number) => string;
  detail?: string;
  href?: string;
  tone?: "neutral" | "bad";
}

function MetricCell({ label, value, format = String, detail, href, tone }: Metric) {
  const shown = useCountUp(value);
  const body = (
    <>
      <span className="block text-[13px] text-muted">{label}</span>
      <span
        className={cn(
          "mt-1 block text-[28px] leading-8 font-semibold tracking-[-0.02em] tabular-nums",
          tone === "bad" && "text-bad",
        )}
      >
        <span aria-hidden>{format(shown)}</span>
        <span className="sr-only">{format(value)}</span>
      </span>
      {detail && <span className="mt-0.5 block text-xs text-faint">{detail}</span>}
    </>
  );
  const cell = "block h-full bg-surface px-4 py-3";
  return href ? (
    <Link href={href} className={cn(cell, "transition-colors hover:bg-subtle/60")}>
      {body}
    </Link>
  ) : (
    <div className={cell}>{body}</div>
  );
}

/** Related figures in one ruled band instead of a row of separate cards. */
export function MetricStrip({ items, className }: { items: Metric[]; className?: string }) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-line shadow-card",
        items.length === 5
          ? "md:grid-cols-5"
          : items.length === 3
            ? "md:grid-cols-3"
            : "md:grid-cols-4",
        items.length % 2 === 1 && "max-md:[&>li:last-child]:col-span-2",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item.label}>
          <MetricCell {...item} />
        </li>
      ))}
    </ul>
  );
}

export function Timeline({
  items,
}: {
  items: Array<{ id: string; title: ReactNode; meta: string; fresh?: boolean }>;
}) {
  return (
    <ol className="space-y-4">
      {items.map((item, index) => (
        <li
          key={item.id}
          className={cn(
            "relative flex animate-rise gap-3",
            item.fresh && "animate-flash rounded-md",
          )}
        >
          {index < items.length - 1 && (
            <span aria-hidden className="absolute top-4 -bottom-4 left-[4px] w-px bg-line" />
          )}
          <span
            aria-hidden
            className="mt-1.5 size-[9px] shrink-0 rounded-full border-2 border-accent bg-surface"
          />
          <div className="min-w-0">
            <p className="text-[13px] break-words">{item.title}</p>
            <p className="text-xs text-faint">{item.meta}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Label/value pairs for profile panels. */
export function Details({ items }: { items: Array<[string, ReactNode]> }) {
  return (
    <dl className="divide-y">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 py-2.5 first:pt-0 last:pb-0"
        >
          <dt className="text-[13px] text-faint">{label}</dt>
          <dd className="min-w-0 text-[13px] break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
