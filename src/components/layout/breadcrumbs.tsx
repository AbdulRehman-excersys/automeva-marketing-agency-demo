"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useData } from "@/store/app-store";
import { NAV_ITEMS } from "./nav";

export function Breadcrumbs() {
  const pathname = usePathname();
  const data = useData();
  const [, section = "", id] = pathname.split("/");
  const root = NAV_ITEMS.find((item) => item.href === `/${section}`);
  if (!root) return null;

  const clientName = (clientId?: string) =>
    data.clients.find((client) => client.id === clientId)?.company;
  const leaf = !id
    ? null
    : section === "clients" || section === "onboarding"
      ? clientName(id)
      : section === "campaigns"
        ? data.campaigns.find((item) => item.id === id)?.name
        : section === "reports"
          ? clientName(data.reports.find((item) => item.id === id)?.clientId)
          : null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0 max-md:hidden">
      <ol className="flex items-center gap-1.5 text-[13px]">
        <li className={leaf ? "text-muted" : "font-medium"}>
          {leaf ? (
            <Link href={root.href} className="hover:text-ink hover:underline">
              {root.label}
            </Link>
          ) : (
            <span aria-current="page">{root.label}</span>
          )}
        </li>
        {leaf && (
          <li className="flex min-w-0 items-center gap-1.5 font-medium">
            <ChevronRight aria-hidden className="size-3.5 shrink-0 text-faint" />
            <span aria-current="page" className="truncate">
              {leaf}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
