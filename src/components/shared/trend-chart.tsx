"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Segmented } from "@/components/ui/controls";
import type { PerformancePoint } from "@/domain/types";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatCompact, formatMoney, formatNumber, formatShortDate } from "@/lib/format";

const METRICS = {
  conversions: "Conversions",
  clicks: "Clicks",
  impressions: "Impressions",
  spend: "Spend",
} as const;
type Metric = keyof typeof METRICS;

/** One metric at a time keeps a single, honest y-axis. */
export function TrendChart({
  series,
  height = 240,
}: {
  series: PerformancePoint[];
  height?: number;
}) {
  const [metric, setMetric] = useState<Metric>("conversions");
  const reduced = useReducedMotion();
  const format = (value: number) => (metric === "spend" ? formatMoney(value) : formatNumber(value));
  const total = series.reduce((sum, point) => sum + point[metric], 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        <p>
          <span className="text-xl font-semibold tabular-nums">{format(total)}</span>{" "}
          <span className="text-xs text-faint">{METRICS[metric].toLowerCase()} in period</span>
        </p>
        <Segmented
          label="Metric"
          value={metric}
          onChange={setMetric}
          options={(Object.keys(METRICS) as Metric[]).map((key) => ({
            value: key,
            label: METRICS[key],
          }))}
        />
      </div>
      <div
        className="px-2 pt-3 pb-2"
        style={{ height }}
        role="img"
        aria-label={`Daily ${METRICS[metric].toLowerCase()} over ${series.length} days, total ${format(total)}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 4, right: 20, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#ecece6" />
            <XAxis
              dataKey="date"
              tickFormatter={formatShortDate}
              tickLine={false}
              axisLine={{ stroke: "#d3d3cb" }}
              tick={{ fontSize: 11, fill: "#6f7875" }}
              minTickGap={32}
            />
            <YAxis
              width={44}
              tickFormatter={formatCompact}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#6f7875" }}
            />
            <Tooltip
              formatter={(value) => [format(Number(value)), METRICS[metric]]}
              labelFormatter={(label) => formatShortDate(String(label))}
              contentStyle={{ borderRadius: 8, border: "1px solid #e5e5df", fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey={metric}
              stroke="#0f6e5c"
              strokeWidth={2}
              fill="#0f6e5c"
              fillOpacity={0.08}
              isAnimationActive={!reduced}
              animationDuration={600}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
