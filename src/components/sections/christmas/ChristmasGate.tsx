"use client";

import type { ReactNode } from "react";
import { isUnlocked, useNow } from "@/lib/time";
import { pageByHref } from "@/content/occasions";

/** Shows `locked` until Christmas morning (IST), then the real page. Flips live at midnight. */
export default function ChristmasGate({ locked, children }: { locked: ReactNode; children: ReactNode }) {
  const now = useNow();
  return <>{isUnlocked(pageByHref("/christmas")?.unlocks, now) ? children : locked}</>;
}
