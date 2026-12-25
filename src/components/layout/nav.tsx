"use client";

import {
  BarChart3,
  Building2,
  CheckSquare,
  LayoutDashboard,
  Megaphone,
  Plug,
  Receipt,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  Stamp,
  Users,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useData } from "@/store/app-store";

const GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard },
      { href: "/clients", label: "Clients", icon: Building2 },
      { href: "/onboarding", label: "AI Onboarding", icon: Sparkles },
    ],
  },
  {
    label: "Delivery",
    items: [
      { href: "/campaigns", label: "Campaigns", icon: Megaphone },
      { href: "/tasks", label: "Tasks", icon: CheckSquare },
      { href: "/reports", label: "Reporting", icon: BarChart3 },
      { href: "/approvals", label: "Approvals", icon: Stamp },
      { href: "/billing", label: "Billing", icon: Receipt },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/automations", label: "Automations", icon: Workflow },
      { href: "/team", label: "Team", icon: Users },
      { href: "/integrations", label: "Integrations", icon: Plug },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const NAV_ITEMS = GROUPS.flatMap((group) => group.items);

/** A megaphone: the mark for a marketing agency. Keep `app/icon.svg` in step with it. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 28 28" className={cn("size-7 shrink-0", className)}>
      <rect width="28" height="28" rx="7" fill="#0d6b58" />
      <path d="M6 11.5h4.5L18 7v14l-7.5-4.5H6z" fill="#fff" stroke="#fff" strokeLinejoin="round" />
      <path
        d="M9 17v3.5h2.5V17"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M21 11a4.2 4.2 0 0 1 0 6"
        fill="none"
        stroke="#6ee7b7"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sidebar({
  onNavigate,
  collapsed = false,
  onToggle,
}: {
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggle?: () => void;
}) {
  const pathname = usePathname();
  const data = useData();
  const pending = data.approvals.filter((item) => item.status === "Pending").length;
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <div
      className={cn(
        "flex h-full flex-col gap-5 bg-pine-950 px-3 py-4 text-white/70",
        !collapsed && "overflow-y-auto",
      )}
    >
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-2.5 px-1.5 focus-visible:outline-mint"
      >
        <Logo />
        <span className={cn("leading-tight whitespace-nowrap", collapsed && "sr-only")}>
          <span className="block text-sm font-semibold text-white">Automeva</span>
          <span className="block text-xs text-mint">AgencyFlow AI</span>
        </span>
      </Link>
      <nav aria-label="Main" className="flex-1 space-y-4">
        {GROUPS.map((group) => (
          <div key={group.label}>
            {collapsed ? (
              <div aria-hidden className="mx-2 mb-2 h-px bg-white/10" />
            ) : (
              <p className="mb-1 px-2.5 text-xs text-white/55">{group.label}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                const badge = item.href === "/approvals" && pending > 0;
                return (
                  <li key={item.href}>
                    <Tooltip label={item.label} side="right" show={collapsed} className="w-full">
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-mint",
                          active ? "bg-pine-800 text-white" : "hover:bg-pine-900 hover:text-white",
                        )}
                      >
                        {active && (
                          <span
                            aria-hidden
                            className="absolute inset-y-2 left-0 w-0.5 animate-fade-in rounded-full bg-mint"
                          />
                        )}
                        <item.icon
                          aria-hidden
                          className={cn("size-4 shrink-0", active && "text-mint")}
                        />
                        <span className={cn("whitespace-nowrap", collapsed && "sr-only")}>
                          {item.label}
                        </span>
                        {badge && (
                          <span
                            className={cn(
                              "rounded-md bg-white/12 px-1.5 text-[11px] leading-4 text-white tabular-nums",
                              collapsed ? "absolute -top-1 -right-1 bg-pine-800" : "ml-auto",
                            )}
                          >
                            {pending}
                            <span className="sr-only"> pending</span>
                          </span>
                        )}
                      </Link>
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {onToggle && (
        <Tooltip label="Expand sidebar" side="right" show={collapsed} className="w-full">
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] hover:bg-pine-900 hover:text-white focus-visible:outline-mint"
          >
            <ToggleIcon aria-hidden className="size-4 shrink-0" />
            {!collapsed && "Collapse"}
          </button>
        </Tooltip>
      )}
    </div>
  );
}
