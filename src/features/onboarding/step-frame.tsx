import { ArrowLeft, ArrowRight, Wand2 } from "lucide-react";
import type { FormEventHandler, ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  description: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onBack?: () => void;
  onSample: () => void;
  children: ReactNode;
}

export function StepFrame({ title, description, onSubmit, onBack, onSample, children }: Props) {
  return (
    <form noValidate onSubmit={onSubmit} className="animate-rise">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-[13px] text-muted">{description}</p>
        </div>
        <Button size="sm" variant="ghost" onClick={onSample}>
          <Wand2 />
          Use sample answers
        </Button>
      </div>
      <div className="space-y-4 p-5">{children}</div>
      <div className="sticky bottom-(--presenter-h) z-10 flex justify-between gap-2 rounded-b-xl border-t bg-surface px-5 py-3">
        {onBack ? (
          <Button onClick={onBack}>
            <ArrowLeft />
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button data-tour="onboarding-next" type="submit" variant="primary">
          Save and continue
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
