"use client";

import { useEffect, useRef } from "react";
import { menuStore } from "@/lib/transition";

/** Sticky gold "— SCROLL —" marquee pill, bottom-left. Hides near the end and when the menu opens. */
export default function ScrollPill() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const end = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - window.innerHeight * 0.6;
      ref.current!.style.opacity = end || menuStore.get() ? "0" : "1";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    const off = menuStore.subscribe(update);
    return () => {
      window.removeEventListener("scroll", update);
      off();
    };
  }, []);
  const text = "— SCROLL — SCROLL — SCROLL ";
  return (
    <div
      ref={ref}
      className="pointer-events-none fixed bottom-4 left-4 z-[85] w-40 overflow-hidden rounded-full border-2 border-ink bg-gold py-1.5 text-ink shadow-[0_4px_0_#040a2c] transition-opacity duration-500 md:bottom-6 md:left-[2.5vw] md:w-52"
      aria-hidden
    >
      <div className="marquee-track font-judge text-xs md:text-sm">
        <span className="whitespace-pre">{text}</span>
        <span className="whitespace-pre">{text}</span>
      </div>
    </div>
  );
}
