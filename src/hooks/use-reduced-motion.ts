"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const supported = () => typeof window !== "undefined" && "matchMedia" in window;

function subscribe(onChange: () => void) {
  if (!supported()) return () => {};
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Assumes reduced motion where the preference cannot be read (server, tests). */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => !supported() || window.matchMedia(QUERY).matches,
    () => true,
  );
}
