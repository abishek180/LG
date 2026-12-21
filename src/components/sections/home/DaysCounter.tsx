"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SINCE } from "@/lib/anniversary";
import { daysCounter } from "@/content/home";

const DIGITS = 4;

/**
 * matvoyce odometer, scroll-driven: giant italic wheels roll from 0000 up to
 * the real number of days since 9 Dec 2018 as she scrolls through.
 */
export default function DaysCounter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const days = Math.floor((Date.now() - SINCE) / 86400000);
      const cols = gsap.utils.toArray<HTMLElement>(".dc-col", root.current);
      const set = (v: number) => {
        cols.forEach((c, i) => {
          const place = 10 ** (DIGITS - 1 - i);
          // the last wheel rolls smoothly, higher ones tick over like an odometer
          const d = i === DIGITS - 1 ? (v / place) % 10 : Math.floor(v / place) % 10;
          gsap.set(c, { yPercent: -(d * 100) / 11 });
        });
      };
      set(0);
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=130%",
          scrub: 0.8,
          pin: true,
          anticipatePin: 1,
          onUpdate: (s) => set(s.progress * days),
        },
      });
      gsap.fromTo(".dc-stk", { scale: 0, rotate: -90 }, { scale: 1, rotate: 12, ease: "elastic.out(1, 0.5)", duration: 1, scrollTrigger: { trigger: root.current, start: "top 60%" } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex h-svh w-full flex-col items-center justify-center overflow-hidden bg-powder px-[4vw] text-center text-ink">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] md:text-sm">{daysCounter.kicker}</p>
      <div className="relative mt-[3vh] font-judge text-[33vw] text-azure md:text-[21vw]" style={{ lineHeight: 1, textShadow: "0.035em 0.035em 0 #040a2c, 0.07em 0.07em 0 #f5c56b" }}>
        {Array.from({ length: DIGITS }, (_, i) => (
          <span key={i} className="relative inline-block h-[1em] overflow-hidden px-[0.04em] align-top">
            <span className="dc-col block">
              {Array.from({ length: 11 }, (_, k) => (
                <span key={k} className="block h-[1em]">
                  {k % 10}
                </span>
              ))}
            </span>
          </span>
        ))}
        <span className="dc-stk sticker absolute -right-[6vw] -top-[4vw] h-[16vw] w-[16vw] bg-gold text-[8vw] md:-right-[3vw] md:h-[8vw] md:w-[8vw] md:text-[4vw]">{daysCounter.sticker}</span>
      </div>
      <p className="mt-[3vh] font-judge text-sm md:text-xl">{daysCounter.sub}</p>
    </section>
  );
}
