"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { elapsed, SINCE, useYearsTogether } from "@/lib/anniversary";
import { anniversary } from "@/content/love";

const UNITS = ["years", "days", "hours", "minutes", "seconds"] as const;
const fmt = (n: number) => n.toLocaleString("en-IN");

/** ⏱️ Live counter since 9 Dec 2018 + playful stats. */
export default function TogetherSince() {
  const root = useRef<HTMLElement>(null);
  const unitRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const statRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const totalRef = useRef<HTMLSpanElement>(null);
  const counted = useRef(false);
  const years = useYearsTogether();

  // Live ticking clock (DOM writes, no re-renders)
  useEffect(() => {
    let last = -1;
    const tick = () => {
      const e = elapsed();
      UNITS.forEach((u) => {
        const el = unitRefs.current[u];
        if (!el) return;
        const v = String(e[u]).padStart(u === "days" ? 3 : 2, "0");
        if (el.textContent !== v) {
          el.textContent = v;
          if (u === "seconds" && e.seconds !== last) gsap.fromTo(el, { yPercent: -30, opacity: 0.4 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
        }
      });
      last = e.seconds;
      if (counted.current) {
        statRefs.current.forEach((el, i) => el && (el.textContent = fmt(statValue(i))));
        if (totalRef.current) totalRef.current.textContent = fmt(e.totalDays);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      gsap.from(".ts-in", {
        y: 60,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
      // stats count up from 0 the first time they appear
      gsap.from(".ts-stat", {
        scale: 0.85,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "back.out(1.8)",
        scrollTrigger: {
          trigger: ".ts-stats",
          start: "top 80%",
          onEnter: () => {
            const o = { k: 0 };
            gsap.to(o, {
              k: 1,
              duration: 2.4,
              ease: "power3.out",
              onUpdate: () => {
                statRefs.current.forEach((el, i) => el && (el.textContent = fmt(Math.round(statValue(i) * o.k))));
                if (totalRef.current) totalRef.current.textContent = fmt(Math.round(elapsed().totalDays * o.k));
              },
              onComplete: () => (counted.current = true),
            });
          },
          once: true,
        },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#040a2c,#0a1a5c_60%,#040a2c)] px-[4vw] py-[14vh] text-white">
      {/* giant year number */}
      <div className="pointer-events-none absolute -right-[4vw] top-[2vh] select-none font-mega text-[60vw] leading-none text-white/[0.035] md:text-[40vw]">{years}</div>

      <p className="ts-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">
        Together since 9 December {new Date(SINCE).getFullYear()}
      </p>
      <h2 className="ts-in mt-2 font-mega text-[16vw] uppercase leading-[0.85] md:text-[8vw]">
        <span className="gold-shine">{years} years</span> of us
      </h2>
      <p className="ts-in mt-4 max-w-xl text-lg text-ice/80 md:text-xl">
        And the clock is still running. Every second of it belongs to you.
      </p>

      {/* live counter */}
      <div className="ts-in mt-[6vh] grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-5">
        {UNITS.map((u) => (
          <div key={u} className={`glass flex flex-col items-center rounded-[28px] px-2 py-5 md:py-8 ${u === "years" ? "col-span-2 md:col-span-1" : ""}`}>
            <span className="overflow-hidden">
              <span ref={(el) => { unitRefs.current[u] = el; }} className="block font-mega text-[14vw] leading-none tabular-nums md:text-[6vw]">
                00
              </span>
            </span>
            <span className="mt-1 text-xs uppercase tracking-[0.3em] text-sky md:text-sm">{u}</span>
          </div>
        ))}
      </div>

      {/* playful stats */}
      <div className="ts-stats mt-[8vh] grid gap-4 md:grid-cols-4 md:gap-5">
        <div className="ts-stat rounded-[28px] bg-[linear-gradient(135deg,#ffe6ad,#f5c56b)] p-6 text-ink">
          <span ref={totalRef} className="block font-mega text-6xl leading-none md:text-7xl">0</span>
          <p className="mt-2 font-semibold">days with you, and counting</p>
        </div>
        {anniversary.stats.map((s, i) => (
          <div key={s.label} className="ts-stat glass rounded-[28px] p-6">
            <span ref={(el) => { statRefs.current[i] = el; }} className="block font-mega text-5xl leading-none md:text-6xl">0</span>
            <p className="mt-2 text-ice/85">≈ {s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function statValue(i: number) {
  const s = anniversary.stats[i];
  const e = elapsed();
  if ("perMinute" in s && s.perMinute) return e.totalMinutes * s.perMinute;
  if ("perDay" in s && s.perDay) return e.totalDays * s.perDay;
  return 0;
}
