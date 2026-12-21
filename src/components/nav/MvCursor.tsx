"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { cursorLabel } from "@/lib/cursor";

/**
 * matvoyce cursor: the normal arrow keeps working, and a little pill trails it
 * with a label from the nearest [data-cursor] element (or a forced label such
 * as "LOADING…" during page transitions). Mouse only.
 */
export default function MvCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current!;
    const text = el.firstElementChild as HTMLElement;
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    let hover = "";
    const show = () => {
      const label = cursorLabel.get() || hover;
      if (label) text.textContent = label;
      gsap.to(el, { scale: label ? 1 : 0, duration: 0.3, ease: label ? "back.out(2.5)" : "power2.in" });
    };
    const move = (e: PointerEvent) => {
      xTo(e.clientX + 16);
      yTo(e.clientY + 20);
      const t = (e.target as Element | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      const next = t?.dataset.cursor ?? "";
      if (next !== hover) {
        hover = next;
        show();
      }
    };
    window.addEventListener("pointermove", move);
    const off = cursorLabel.subscribe(show);
    return () => {
      window.removeEventListener("pointermove", move);
      off();
    };
  }, []);
  return (
    <div ref={ref} className="pointer-events-none fixed left-0 top-0 z-[99] scale-0 rounded-full border-2 border-ink bg-sky px-2.5 py-1 shadow-[0_3px_0_#040a2c]" aria-hidden>
      <span className="block whitespace-nowrap font-judge text-[11px] text-ink" />
    </div>
  );
}
