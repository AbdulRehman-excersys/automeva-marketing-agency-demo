"use client";

import { Check, Loader2, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const STAGE_MS = 650;

/** Staged progress for simulated AI work; calls `onDone` after the last stage. */
export function Generating({
  title,
  stages,
  onDone,
}: {
  title: string;
  stages: string[];
  onDone: () => void;
}) {
  const [stage, setStage] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const timer = window.setTimeout(
      () => (stage < stages.length ? setStage(stage + 1) : done.current()),
      STAGE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [stage, stages.length]);

  return (
    <div role="status" className="mx-auto max-w-sm px-4 py-10">
      <p className="mb-4 flex items-center gap-2 font-medium text-ai">
        <Sparkles className="size-4" />
        {title}
        <span aria-hidden className="flex gap-1">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="size-1 animate-bounce rounded-full bg-ai"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
      </p>
      <div aria-hidden className="mb-4 h-1 overflow-hidden rounded-full bg-ai-soft">
        <div
          className="h-full rounded-full bg-ai transition-[width] duration-700 ease-linear"
          style={{ width: `${(Math.min(stage + 1, stages.length) / stages.length) * 100}%` }}
        />
      </div>
      <ul className="space-y-2.5">
        {stages.map((label, index) => (
          <li
            key={label}
            className={
              index > stage
                ? "flex items-center gap-2.5 text-faint/60"
                : "flex items-center gap-2.5"
            }
          >
            {index < stage ? (
              <Check className="size-4 text-accent" />
            ) : index === stage ? (
              <Loader2 className="size-4 animate-spin text-ai" />
            ) : (
              <span className="size-4" />
            )}
            <span className="text-[13px]">{label}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-faint">
        Simulated assistant. No AI model or external service is called.
      </p>
    </div>
  );
}
