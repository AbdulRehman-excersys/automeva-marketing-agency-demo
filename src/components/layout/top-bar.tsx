"use client";

import { Bell, CheckCheck, FlaskConical, Menu, RotateCcw, Settings, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { DropdownItem, DropdownMenu } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import { Tooltip } from "@/components/ui/tooltip";
import { setLocalFlag, UI_FLAGS } from "@/hooks/use-local-flag";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";
import { Breadcrumbs } from "./breadcrumbs";
import { DemoGuide } from "./demo-guide";
import { GlobalSearch } from "./global-search";
import { RegionSelect } from "./region-select";

function Notifications() {
  const { notifications } = useData();
  const router = useRouter();
  const unread = notifications.filter((item) => !item.read).length;
  return (
    <DropdownMenu
      trigger={
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notifications, ${unread} unread`}
        >
          <Bell />
          {unread > 0 && (
            <span
              key={unread}
              aria-hidden
              className="absolute top-1 right-1 min-w-4 animate-pop-in rounded-full bg-bad px-1 text-[10px] leading-4 text-white"
            >
              {unread}
            </span>
          )}
        </Button>
      }
    >
      <div className="w-80 max-w-[85vw]">
        <p className="px-2.5 py-2 text-sm font-semibold">Notifications</p>
        {notifications.slice(0, 7).map((item) => (
          <DropdownItem
            key={item.id}
            className="items-start"
            onSelect={() => {
              actions.markNotificationsRead(item.id);
              router.push(item.href);
            }}
          >
            <span
              aria-hidden
              className={cn(
                "mt-1.5 size-1.5 shrink-0 rounded-full",
                item.read ? "bg-transparent" : "bg-accent",
              )}
            />
            <span>
              <span className={cn("block", !item.read && "font-medium")}>{item.title}</span>
              <span className="text-xs text-faint">{timeAgo(item.at)}</span>
            </span>
          </DropdownItem>
        ))}
        {notifications.length === 0 && (
          <p className="px-2.5 py-4 text-center text-[13px] text-muted">You are all caught up.</p>
        )}
        {unread > 0 && (
          <DropdownItem
            className="justify-center border-t text-accent"
            onSelect={() => actions.markNotificationsRead()}
          >
            <CheckCheck aria-hidden className="size-4" />
            Mark all as read
          </DropdownItem>
        )}
      </div>
    </DropdownMenu>
  );
}

function useReset() {
  const router = useRouter();
  return () => {
    actions.resetDemo();
    setLocalFlag(UI_FLAGS.touring, false);
    router.push("/");
    toast.success("Demo reset to its starting data");
  };
}

function ResetDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reset = useReset();
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => !value && onClose()}
      title="Reset the demo?"
      description="All changes made in this browser are discarded and the sample data is restored."
    >
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="primary"
          onClick={() => {
            onClose();
            reset();
          }}
        >
          Reset demo
        </Button>
      </div>
    </Dialog>
  );
}

export function ResetDemoButton({ label = false }: { label?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tooltip label="Reset demo" show={!label}>
        <Button
          variant={label ? "secondary" : "ghost"}
          size={label ? "md" : "icon"}
          aria-label="Reset demo"
          onClick={() => setOpen(true)}
        >
          <RotateCcw />
          {label && "Reset demo"}
        </Button>
      </Tooltip>
      <ResetDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function DataIndicator() {
  return (
    <DropdownMenu
      trigger={
        <button
          type="button"
          className="flex h-8 items-center gap-1.5 rounded-lg border border-warn/25 bg-warn-soft px-2.5 text-xs font-medium text-warn max-md:hidden"
        >
          <FlaskConical aria-hidden className="size-3.5" />
          Sample data
        </button>
      }
    >
      <div className="w-72 space-y-2 p-2.5 text-[13px]">
        <p className="font-semibold">This is a demonstration</p>
        <p className="text-muted">
          The agency, clients, people and figures are fictional. AI output and automation runs are
          simulated.
        </p>
        <p className="text-muted">
          No ad platform, email or CRM is connected, and nothing leaves this browser.
        </p>
      </div>
    </DropdownMenu>
  );
}

function UserMenu() {
  const data = useData();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const user = data.team.find((member) => member.id === data.currentUserId);
  return (
    <>
      <DropdownMenu
        trigger={
          <button
            type="button"
            aria-label={`Account: ${user?.name}`}
            className="ml-1 rounded-full transition-transform active:scale-95"
          >
            <Avatar name={user?.name ?? "User"} className="size-8" />
          </button>
        }
      >
        <div className="w-60">
          <div className="border-b px-2.5 py-2">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-faint">
              {user?.role}, {data.settings.agency.name}
            </p>
          </div>
          <DropdownItem onSelect={() => router.push("/settings")}>
            <Settings aria-hidden className="size-4 text-faint" />
            Settings
          </DropdownItem>
          <DropdownItem onSelect={() => router.push("/team")}>
            <Users aria-hidden className="size-4 text-faint" />
            Team
          </DropdownItem>
          <DropdownItem onSelect={() => setLocalFlag(UI_FLAGS.welcomed, false)}>
            <FlaskConical aria-hidden className="size-4 text-faint" />
            Show the welcome screen
          </DropdownItem>
          <DropdownItem onSelect={() => setConfirming(true)}>
            <RotateCcw aria-hidden className="size-4 text-faint" />
            Reset demo
          </DropdownItem>
        </div>
      </DropdownMenu>
      <ResetDialog open={confirming} onClose={() => setConfirming(false)} />
    </>
  );
}

export function TopBar({ onOpenNav }: { onOpenNav: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-surface px-3 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open navigation"
        onClick={onOpenNav}
      >
        <Menu />
      </Button>
      <Breadcrumbs />
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <GlobalSearch />
        <RegionSelect compact />
        <DataIndicator />
        <DemoGuide />
        <Notifications />
        <ResetDemoButton />
        <UserMenu />
      </div>
    </header>
  );
}
