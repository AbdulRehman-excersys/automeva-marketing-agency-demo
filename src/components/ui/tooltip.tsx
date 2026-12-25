import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Visual hint for icon-only controls. The control itself must carry the accessible name. */
export function Tooltip({
  label,
  side = "bottom",
  show = true,
  className,
  children,
}: {
  label: string;
  side?: "bottom" | "right";
  show?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("group/tip relative inline-flex", className)}>
      {children}
      {show && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute z-50 rounded-md bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-pop transition-[opacity,translate] duration-150 group-focus-within/tip:opacity-100 group-hover/tip:opacity-100 group-hover/tip:delay-300",
            side === "bottom"
              ? "top-full left-1/2 mt-1.5 -translate-x-1/2 translate-y-1 group-hover/tip:translate-y-0"
              : "top-1/2 left-full ml-2 -translate-x-1 -translate-y-1/2 group-hover/tip:translate-x-0",
          )}
        >
          {label}
        </span>
      )}
    </span>
  );
}
