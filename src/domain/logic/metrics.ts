/** Deterministic simulated performance data. Nothing here comes from an advertising platform. */
import { addDays } from "@/lib/date";
import type { Campaign, PerformancePoint, ServiceType } from "../types";

export interface Totals {
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;
  costPerResult: number;
}

function hash(value: string): number {
  let result = 2166136261;
  for (let i = 0; i < value.length; i += 1)
    result = Math.imul(result ^ value.charCodeAt(i), 16777619);
  return result >>> 0;
}

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROFILE: Record<ServiceType, { cpm: number; ctr: number; cvr: number }> = {
  "Google Ads": { cpm: 28, ctr: 0.038, cvr: 0.045 },
  "Meta Ads": { cpm: 11, ctr: 0.012, cvr: 0.032 },
  SEO: { cpm: 14, ctr: 0.028, cvr: 0.022 },
  "Social Media": { cpm: 8, ctr: 0.016, cvr: 0.018 },
  "Email Marketing": { cpm: 16, ctr: 0.034, cvr: 0.04 },
};

export function simulateSeries(
  campaign: Pick<Campaign, "id" | "type" | "budget">,
  endDate: string,
  days: number,
): PerformancePoint[] {
  const next = random(hash(`${campaign.id}:${days}`));
  const profile = PROFILE[campaign.type];
  // Budget is treated as a monthly figure.
  const dailySpend = campaign.budget / 30;
  const trend = (next() - 0.35) * 0.4;
  return Array.from({ length: days }, (_, index) => {
    const spend = dailySpend * (0.8 + next() * 0.4);
    const lift = 1 + trend * (index / days);
    const impressions = Math.round((spend / profile.cpm) * 1000 * lift);
    const clicks = Math.round(impressions * profile.ctr * (0.85 + next() * 0.3));
    const conversions = Math.round(clicks * profile.cvr * (0.75 + next() * 0.5));
    return {
      date: addDays(endDate, index - days + 1),
      impressions,
      clicks,
      conversions,
      spend: Math.round(spend * 100) / 100,
    };
  });
}

export function totals(series: PerformancePoint[]): Totals {
  const sum = series.reduce(
    (acc, point) => ({
      impressions: acc.impressions + point.impressions,
      clicks: acc.clicks + point.clicks,
      conversions: acc.conversions + point.conversions,
      spend: acc.spend + point.spend,
    }),
    { impressions: 0, clicks: 0, conversions: 0, spend: 0 },
  );
  return {
    ...sum,
    ctr: sum.impressions ? sum.clicks / sum.impressions : 0,
    costPerResult: sum.conversions ? sum.spend / sum.conversions : 0,
  };
}

/** Combines several campaigns' series by date. */
export function mergeSeries(all: PerformancePoint[][]): PerformancePoint[] {
  const byDate = new Map<string, PerformancePoint>();
  for (const point of all.flat()) {
    const current = byDate.get(point.date);
    byDate.set(
      point.date,
      current
        ? {
            date: point.date,
            impressions: current.impressions + point.impressions,
            clicks: current.clicks + point.clicks,
            conversions: current.conversions + point.conversions,
            spend: current.spend + point.spend,
          }
        : { ...point },
    );
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Relative change of the second half of a series against the first half. */
export function halfOverHalf(
  series: PerformancePoint[],
  key: "clicks" | "conversions" | "impressions",
): number {
  const half = Math.floor(series.length / 2);
  const sum = (points: PerformancePoint[]) =>
    points.reduce((total, point) => total + point[key], 0);
  const earlier = sum(series.slice(series.length - half * 2, series.length - half));
  return earlier ? (sum(series.slice(series.length - half)) - earlier) / earlier : 0;
}
