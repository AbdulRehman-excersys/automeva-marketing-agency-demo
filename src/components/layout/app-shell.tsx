"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Toaster } from "sonner";
import { Dialog } from "@/components/ui/dialog";
import { UI_FLAGS, useLocalFlag } from "@/hooks/use-local-flag";
import { setRegion } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { PresenterBar } from "./demo-guide";
import { Sidebar } from "./nav";
import { TopBar } from "./top-bar";
import { Welcome } from "./welcome";

function LoadingShell() {
  return (
    <div role="status" className="flex min-h-dvh">
      <div className="hidden w-60 bg-pine-950 lg:block" />
      <div className="flex-1 space-y-4 p-6">
        <span className="sr-only">Loading workspace</span>
        <div className="h-8 w-56 animate-pulse rounded-lg bg-line" />
        <div className="h-28 animate-pulse rounded-xl bg-line/70" />
        <div className="h-72 animate-pulse rounded-xl bg-line/70" />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const ready = useAppStore((store) => store.data !== null);
  const hydrate = useAppStore((store) => store.hydrate);
  const pathname = usePathname();
  const region = useAppStore((store) => store.data?.settings.region);
  // Set before children render so every formatter on the page agrees.
  setRegion(region);
  const [touring] = useLocalFlag(UI_FLAGS.touring);
  const [navPath, setNavPath] = useState<string | null>(null);

  const [collapsed, setCollapsed] = useLocalFlag(UI_FLAGS.navCollapsed);

  useEffect(() => hydrate(), [hydrate]);

  if (!ready) return <LoadingShell />;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:shadow-pop"
      >
        Skip to content
      </a>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 ease-out-soft lg:block",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </aside>
      <Dialog
        variant="nav"
        title="Navigation"
        open={navPath === pathname}
        onOpenChange={(open) => setNavPath(open ? pathname : null)}
      >
        <Sidebar onNavigate={() => setNavPath(null)} />
      </Dialog>
      <div
        className={cn(
          "flex min-h-dvh flex-col transition-[padding] duration-200 ease-out-soft",
          collapsed ? "lg:pl-16" : "lg:pl-60",
        )}
        style={{ "--presenter-h": touring ? "3.5rem" : "0px" } as CSSProperties}
      >
        <TopBar onOpenNav={() => setNavPath(pathname)} />
        <main
          id="main"
          key={`${pathname}:${region}`}
          className="mx-auto w-full max-w-[1320px] flex-1 animate-rise px-3 py-5 sm:px-6 sm:py-6"
        >
          {children}
        </main>
        <PresenterBar />
      </div>
      <Welcome />
      {/* Bottom-left keeps messages off page headings and primary buttons, above the guide bar. */}
      <Toaster
        position="bottom-left"
        offset={{ bottom: touring ? 72 : 16, left: 16 }}
        mobileOffset={{ bottom: touring ? 72 : 16 }}
        duration={3000}
        richColors
        closeButton
      />
    </>
  );
}
