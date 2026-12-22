import { useSyncExternalStore } from "react";
import { PREVIEW_LOCKED_PAGES } from "@/content/occasions";

/**
 * Shared ticking clock (one interval for the whole app).
 * Server snapshot is 0 so time-dependent UI renders its "locked/unknown"
 * state on the server and updates right after hydration.
 */
let now = 0;
let timer = 0;
const subs = new Set<() => void>();

function subscribe(fn: () => void) {
  subs.add(fn);
  if (subs.size === 1) {
    now = Date.now();
    timer = window.setInterval(() => {
      now = Date.now();
      subs.forEach((s) => s());
    }, 1000);
  }
  return () => {
    subs.delete(fn);
    if (!subs.size) clearInterval(timer);
  };
}

export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => now || (now = Date.now()),
    () => 0,
  );
}

/** Dev-only `?peek` opens locked pages early so you can preview them. */
export function canPeek() {
  return process.env.NODE_ENV === "development" && typeof window !== "undefined" && new URLSearchParams(window.location.search).has("peek");
}

export function isUnlocked(unlocks: string | undefined, at: number) {
  if (!unlocks || PREVIEW_LOCKED_PAGES) return true;
  if (!at) return false;
  return at >= new Date(unlocks).getTime() || canPeek();
}
