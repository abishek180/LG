"use client";

import { ordinal, useYearsTogether } from "@/lib/anniversary";

/** Fills {years} / {ordinal} with the live count since 9 Dec 2018. */
export default function YearsText({ text }: { text: string }) {
  const years = useYearsTogether();
  return <>{text.replace("{years}", String(years)).replace("{ordinal}", ordinal(years))}</>;
}
