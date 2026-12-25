"use client";

import { Building2, CheckSquare, Megaphone, Search, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/form";
import { useData } from "@/store/app-store";
import { NAV_ITEMS } from "./nav";

interface Result {
  href: string;
  title: string;
  detail: string;
  icon: LucideIcon;
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const data = useData();
  const router = useRouter();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const clientName = (id: string) => data.clients.find((client) => client.id === id)?.company ?? "";
  const all: Result[] = [
    ...NAV_ITEMS.map((item) => ({
      href: item.href,
      title: item.label,
      detail: "Page",
      icon: item.icon,
    })),
    ...data.clients.map((client) => ({
      href: `/clients/${client.id}`,
      title: client.company,
      detail: `Client · ${client.industry}`,
      icon: Building2,
    })),
    ...data.campaigns.map((campaign) => ({
      href: `/campaigns/${campaign.id}`,
      title: campaign.name,
      detail: `Campaign · ${clientName(campaign.clientId)}`,
      icon: Megaphone,
    })),
    ...data.tasks.map((task) => ({
      href: `/tasks?task=${task.id}`,
      title: task.title,
      detail: `Task · ${clientName(task.clientId)}`,
      icon: CheckSquare,
    })),
  ];
  const term = query.trim().toLowerCase();
  const results = (
    term ? all.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(term)) : all
  ).slice(0, 8);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-[13px] text-faint shadow-card hover:bg-subtle xl:w-64"
      >
        <Search aria-hidden className="size-4 shrink-0" />
        <span className="truncate max-xl:sr-only">Search the workspace</span>
        <kbd className="ml-auto hidden rounded border px-1.5 font-sans text-[11px] xl:block">
          ⌘K
        </kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen} title="Search">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (results[0]) go(results[0].href);
          }}
        >
          <Input
            autoFocus
            aria-label="Search the workspace"
            placeholder="Type a name, then press Enter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </form>
        <ul className="mt-3 space-y-0.5">
          {results.map((result) => (
            <li key={result.href}>
              <button
                type="button"
                onClick={() => go(result.href)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-subtle"
              >
                <result.icon aria-hidden className="size-4 shrink-0 text-faint" />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium">{result.title}</span>
                  <span className="block truncate text-xs text-faint">{result.detail}</span>
                </span>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="py-6 text-center text-[13px] text-muted">No matches for “{query}”.</li>
          )}
        </ul>
      </Dialog>
    </>
  );
}
