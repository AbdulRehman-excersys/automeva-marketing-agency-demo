"use client";

import { Select } from "@/components/ui/form";
import { REGIONS, type Region } from "@/lib/format";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

/** Switches currency and date style for the market being presented to. */
export function RegionSelect({ compact = false }: { compact?: boolean }) {
  const { region = "us" } = useData().settings;
  return (
    <Select
      aria-label="Region and currency"
      className={compact ? "h-8 w-28 text-xs max-md:hidden" : "max-w-72"}
      value={region}
      onChange={(event) => actions.updateSettings({ region: event.target.value as Region })}
    >
      {(Object.keys(REGIONS) as Region[]).map((key) => (
        <option key={key} value={key}>
          {compact ? `${key.toUpperCase()} · ${REGIONS[key].currency}` : REGIONS[key].label}
        </option>
      ))}
    </Select>
  );
}
