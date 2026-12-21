"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { LOADED_EVENT, beginLoading, loadProgress, onLoadProgress, quietReady, setPageRevealed, type LoadTask } from "@/lib/loading";

const MIN_SHOW = 2200;
const MAX_WAIT = 15000;

/** One odometer wheel: a column 0–9 that rolls to `digit` */
function Wheel() {
  return (
    <span className="cl-wheel relative inline-block h-[1em] overflow-hidden align-top leading-none">
      <span className="cl-col block">
        {Array.from({ length: 11 }, (_, i) => (
          <span key={i} className="block h-[1em] leading-none">
            {i % 10}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * matvoyce loader: giant italic odometer rolls 000 → 100, then the digits are
 * flung apart and the page wipes in. Later visits (client navigation) render
 * nothing and simply report readiness to the page transition.
 */
export default function CounterLoader({ tasks, caption = "Made only for us", phrases }: { tasks: LoadTask[]; caption?: string; phrases?: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(() => typeof window !== "undefined" && !!window.__loveLoaded);
  const [all] = useState<LoadTask[]>(() => ["fonts", "page", ...tasks]);

  useEffect(() => {
    beginLoading(all);
    if (window.__loveLoaded) return quietReady(all);

    const el = root.current!;
    const q = gsap.utils.selector(el);
    const cols = q(".cl-col");
    const start = performance.now();
    const shown = { p: 0 };
    let exiting = false;
    window.__lenis?.stop();
    // optional rotating status lines under the digits
    const status = q(".cl-status")[0] as HTMLElement | undefined;
    let k = 0;
    const phraseTimer = phrases && status ? window.setInterval(() => {
      k = (k + 1) % phrases.length;
      gsap.fromTo(status, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, onStart: () => { status.textContent = phrases[k]; } });
    }, 1200) : 0;

    const render = () => {
      const n = Math.round(shown.p * 100);
      const digits = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
      // hundreds wheel rolls 0 → 1 (index 1), tens/ones roll through 0–9
      cols.forEach((c, i) => gsap.to(c, { yPercent: -(digits[i] * 100) / 11, duration: 0.45, ease: "power3.out", overwrite: true }));
    };

    const exit = () => {
      if (exiting) return;
      exiting = true;
      gsap
        .timeline({
          onComplete: () => {
            window.__loveLoaded = true;
            window.dispatchEvent(new Event(LOADED_EVENT));
            window.__lenis?.start();
            setGone(true);
          },
        })
        .to(q(".cl-wheel"), { yPercent: (i) => [-140, 120, -160][i], xPercent: (i) => [-30, 10, 40][i], rotate: (i) => [-14, 9, 18][i], duration: 0.7, ease: "expo.in", stagger: 0.06 })
        .to(q(".cl-small"), { opacity: 0, duration: 0.3 }, 0)
        .add(() => setPageRevealed(true), 0.55)
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: "expo.inOut" }, 0.45);
    };

    const update = () => {
      gsap.to(shown, {
        p: loadProgress(all),
        duration: 0.8,
        ease: "power2.out",
        overwrite: true,
        onUpdate: render,
        onComplete: () => {
          if (shown.p >= 1) gsap.delayedCall(Math.max(0, MIN_SHOW - (performance.now() - start)) / 1000, exit);
        },
      });
    };
    const off = onLoadProgress(update);
    update();
    const fail = window.setTimeout(() => gsap.to(shown, { p: 1, duration: 0.5, onUpdate: render, onComplete: exit }), MAX_WAIT);
    return () => {
      off();
      clearTimeout(fail);
      clearInterval(phraseTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[95] overflow-hidden bg-powder text-ink" style={{ clipPath: "inset(0% 0% 0% 0%)" }} role="status" aria-label="Loading">
      <p className="cl-small absolute inset-x-0 top-[22vh] text-center text-[11px] font-semibold uppercase tracking-[0.3em] md:text-sm">{caption}</p>
      <div className="absolute inset-0 grid place-items-center">
        <div className="font-judge text-[34vw] text-azure md:text-[19vw]" style={{ lineHeight: 1 }}>
          <Wheel />
          <Wheel />
          <Wheel />
        </div>
      </div>
      {phrases && <p className="cl-small cl-status absolute inset-x-0 bottom-[20vh] px-6 text-center font-funky text-lg text-royal md:text-2xl">{phrases[0]}</p>}
      <p className="cl-small absolute bottom-6 left-1/2 -translate-x-1/2 font-judge text-xs md:text-sm">
        LOADING<span className="pt-dots" />
      </p>
    </div>
  );
}
