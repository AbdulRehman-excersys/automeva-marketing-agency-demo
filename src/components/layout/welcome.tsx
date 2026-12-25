"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { STAGES } from "@/domain/logic/journey";
import { setLocalFlag, UI_FLAGS, useLocalFlag } from "@/hooks/use-local-flag";
import { spotlight } from "@/lib/spotlight";
import { useData } from "@/store/app-store";
import { Logo } from "./nav";

/** First-visit introduction. Closing it in any way means it is not shown again. */
export function Welcome() {
  const [welcomed, setWelcomed] = useLocalFlag(UI_FLAGS.welcomed);
  const router = useRouter();
  const primary = useRef<HTMLButtonElement>(null);
  const agency = useData().settings.agency.name;

  const start = () => {
    setWelcomed(true);
    setLocalFlag(UI_FLAGS.touring, true);
    router.push("/clients");
    spotlight("add-client");
  };

  return (
    <Primitive.Root open={!welcomed} onOpenChange={(open) => !open && setWelcomed(true)}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-40 bg-pine-950/60 data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
        <Primitive.Content
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            primary.current?.focus();
          }}
          className="fixed top-1/2 left-1/2 z-50 max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-surface shadow-pop outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in"
        >
          <div className="bg-pine-950 px-6 py-7 text-white sm:px-8">
            <div className="mb-5 flex items-center gap-2.5">
              <Logo />
              <span className="text-sm font-semibold">Automeva AgencyFlow AI</span>
            </div>
            <Primitive.Title className="max-w-md text-[28px] leading-[1.15] font-semibold tracking-[-0.025em]">
              Every client, from signature to sign-off
            </Primitive.Title>
            <Primitive.Description className="mt-3 max-w-lg text-sm text-white/70">
              See how a marketing agency could run onboarding, delivery, reporting, client approval
              and billing in one place.
            </Primitive.Description>
            <ol
              aria-label="The client journey"
              className="stagger mt-6 flex flex-wrap items-center gap-x-1.5 gap-y-2"
            >
              {STAGES.map((stage, index) => (
                <li key={stage.id} className="flex items-center gap-1.5 text-xs text-white/85">
                  <span aria-hidden className="size-2 rounded-full bg-mint" />
                  {stage.label}
                  {index < STAGES.length - 1 && (
                    <span aria-hidden className="h-px w-2 bg-white/25 max-sm:hidden" />
                  )}
                </li>
              ))}
            </ol>
          </div>
          <div className="px-6 py-5 sm:px-8">
            <p className="text-[13px] text-muted">
              You are looking at sample data for {agency}, a fictional agency. AI output, campaign
              figures and integrations are simulated, and nothing leaves this browser.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => setWelcomed(true)}>
                Explore on my own
              </Button>
              <Button ref={primary} variant="primary" onClick={start}>
                Start the guided demo
                <ArrowRight />
              </Button>
            </div>
          </div>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
