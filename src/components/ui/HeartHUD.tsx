"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useLoveProgress } from "@/context/LoveProgress";

export function HeartIcon({ filled, className = "" }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.9 0 6.1 4.2 4.6 7.7C19.5 16.4 12 21 12 21z"
        fill={filled ? "url(#hudGrad)" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <defs>
        <linearGradient id="hudGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7cc4ff" />
          <stop offset="1" stopColor="#1f3cff" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Fixed top bar: monogram + collected heart pieces */
export default function HeartHUD() {
  const { pieces } = useLoveProgress();
  const ref = useRef<HTMLDivElement>(null);
  const count = pieces.filter(Boolean).length;

  useEffect(() => {
    if (count === 0) return;
    gsap.fromTo(ref.current, { scale: 1.35 }, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.4)" });
  }, [count]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[4vw] py-4">
      <span className="grid h-10 w-12 -rotate-6 place-items-center rounded-xl border-[3px] border-white bg-royal font-judge text-base text-white shadow-[0_4px_0_#040a2c] md:h-11 md:w-14">A♥</span>
      {/* leaves room on the right for the MENU + button */}
      <div ref={ref} className="pointer-events-auto mr-[116px] flex items-center gap-3 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-ink shadow-[0_3px_0_#040a2c] md:mr-[120px]">
        <span className="hidden font-judge text-xs md:inline">Heart pieces</span>
        <div className="flex gap-1.5">
          {pieces.map((p, i) => (
            <HeartIcon key={i} filled={p} className="h-5 w-5 md:h-6 md:w-6" />
          ))}
        </div>
      </div>
    </header>
  );
}
