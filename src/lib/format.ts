import { daysBetween, parseDate, toDateKey } from "./date";

export type Region = "us" | "uk" | "eu";

/** Currency and date style per market. Figures are relabelled, never converted. */
export const REGIONS: Record<Region, { label: string; currency: string; locale: string }> = {
  us: { label: "United States (USD)", currency: "USD", locale: "en-US" },
  uk: { label: "United Kingdom (GBP)", currency: "GBP", locale: "en-GB" },
  eu: { label: "Europe (EUR)", currency: "EUR", locale: "en-IE" },
};

let active = REGIONS.us;

export function setRegion(region: Region | undefined) {
  active = REGIONS[region ?? "us"];
}

export const currencyCode = () => active.currency;

const money = (value: number, digits?: number) =>
  new Intl.NumberFormat(active.locale, {
    style: "currency",
    currency: active.currency,
    maximumFractionDigits: digits,
  }).format(value);

const integer = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const formatMoney = (value: number) => money(value, 0);
export const formatMoneyExact = (value: number) => money(value);
export const formatNumber = (value: number) => integer.format(value);
export const formatCompact = (value: number) => compact.format(value);

export function formatDate(value: string): string {
  return parseDate(value).toLocaleDateString(active.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatShortDate(value: string): string {
  return parseDate(value).toLocaleDateString(active.locale, { day: "numeric", month: "short" });
}

export function formatDue(dueDate: string, today: string = toDateKey(new Date())): string {
  const days = daysBetween(today, dueDate);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `${-days} days overdue`;
  return formatShortDate(dueDate);
}

export function timeAgo(iso: string, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  const days = Math.floor(minutes / 1440);
  return days < 30 ? `${days}d ago` : formatDate(iso);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
