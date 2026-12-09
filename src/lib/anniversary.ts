import { useSyncExternalStore } from "react";
import { anniversary } from "@/content/love";

export const SINCE = new Date(anniversary.since).getTime();

/** Full years together as of `now` (rolls over every 9 Dec automatically). */
export function yearsTogether(now = Date.now()) {
  const start = new Date(SINCE);
  const d = new Date(now);
  let years = d.getFullYear() - start.getFullYear();
  const passed = d.getMonth() > start.getMonth() || (d.getMonth() === start.getMonth() && d.getDate() >= start.getDate());
  if (!passed) years -= 1;
  return Math.max(1, years);
}

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** Breakdown of time together for the live counter. */
export function elapsed(now = Date.now()) {
  const years = yearsTogether(now);
  const anniv = new Date(SINCE);
  anniv.setFullYear(anniv.getFullYear() + years);
  let ms = Math.max(0, now - anniv.getTime());
  const days = Math.floor(ms / 86_400_000);
  ms -= days * 86_400_000;
  const hours = Math.floor(ms / 3_600_000);
  ms -= hours * 3_600_000;
  const minutes = Math.floor(ms / 60_000);
  ms -= minutes * 60_000;
  const seconds = Math.floor(ms / 1000);
  const totalDays = Math.floor((now - SINCE) / 86_400_000);
  const totalMinutes = Math.floor((now - SINCE) / 60_000);
  return { years, days, hours, minutes, seconds, totalDays, totalMinutes };
}

// Server/prerender renders the year the site was built for; the client
// swaps in the live value after hydration without a mismatch.
const BUILD_YEARS = 8;
const noop = () => () => {};
export function useYearsTogether() {
  return useSyncExternalStore(noop, () => yearsTogether(), () => BUILD_YEARS);
}
