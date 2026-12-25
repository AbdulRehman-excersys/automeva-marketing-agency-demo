"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** `drawer` slides in from the right; `modal` is centred. */
  variant?: "modal" | "drawer" | "nav";
}

const LAYOUT = {
  modal:
    "top-1/2 left-1/2 max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-xl data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
  drawer:
    "inset-y-0 right-0 w-full max-w-lg border-l data-[state=open]:animate-drawer-in data-[state=closed]:animate-drawer-out",
  nav: "inset-y-0 left-0 w-64 data-[state=open]:animate-nav-in data-[state=closed]:animate-nav-out",
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  variant = "modal",
}: DialogProps) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-40 bg-pine-950/40 data-[state=open]:animate-overlay-in data-[state=closed]:animate-overlay-out" />
        <Primitive.Content
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden bg-surface shadow-pop outline-none",
            LAYOUT[variant],
          )}
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          {variant === "nav" ? (
            <>
              <Primitive.Title className="sr-only">{title}</Primitive.Title>
              {children}
            </>
          ) : (
            <>
              <header className="flex items-start justify-between gap-4 border-b px-5 py-4">
                <div className="min-w-0">
                  <Primitive.Title className="text-base font-semibold">{title}</Primitive.Title>
                  {description && (
                    <Primitive.Description className="mt-0.5 text-[13px] text-muted">
                      {description}
                    </Primitive.Description>
                  )}
                </div>
                <Primitive.Close
                  className="rounded-md p-1 text-faint hover:bg-subtle hover:text-ink"
                  aria-label="Close"
                >
                  <X className="size-4" />
                </Primitive.Close>
              </header>
              <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
            </>
          )}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
