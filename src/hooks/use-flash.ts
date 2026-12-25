"use client";

import { useEffect, useState } from "react";

/** True for a moment after `signature` changes, to draw the eye to an updated record. */
export function useFlash(signature: string, fresh = false) {
  const [seen, setSeen] = useState(signature);
  const [on, setOn] = useState(fresh);
  if (seen !== signature) {
    setSeen(signature);
    setOn(true);
  }
  useEffect(() => {
    if (!on) return;
    const timer = window.setTimeout(() => setOn(false), 1600);
    return () => window.clearTimeout(timer);
  }, [on, signature]);
  return on;
}
