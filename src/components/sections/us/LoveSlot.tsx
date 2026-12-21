"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { ScrollTrigger as ST } from "gsap/ScrollTrigger";
import { slot } from "@/content/us";

const ROW = 2.4; // rem per row

/**
 * matvoyce /commercial slot machine: two lists roll past a highlight bar as she
 * scrolls; reasons spin one way, dates the other, the centre card shows the match.
 */
export default function LoveSlot() {
  const root = useRef<HTMLElement>(null);
  const st = useRef<ST | null>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const L = el.querySelector<HTMLElement>(".ls-left")!;
      const R = el.querySelector<HTMLElement>(".ls-right")!;
      const rowsL = [...L.children] as HTMLElement[];
      const rowsR = [...R.children] as HTMLElement[];
      const icon = el.querySelector<HTMLElement>(".ls-icon")!;
      const match = el.querySelector<HTMLElement>(".ls-match")!;
      const card = el.querySelector<HTMLElement>(".ls-card")!;
      const N = slot.reasons.length;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      let last = -1;

      const place = (list: HTMLElement, rows: HTMLElement[], f: number) => {
        gsap.set(list, { y: -f * ROW * rem });
        rows.forEach((r, i) => {
          const d = Math.abs(i - f);
          r.style.opacity = String(Math.max(0.08, 1 - d * 0.16));
          r.classList.toggle("ls-on", d < 0.5);
        });
      };

      const update = (p: number) => {
        const f = p * (N - 1);
        const fr = (N - 1) * (1 - p); // dates spin the other way
        place(L, rowsL, f);
        place(R, rowsR, fr);
        const a = Math.round(f);
        const b = Math.round(fr);
        const key = a * 100 + b;
        if (key !== last) {
          last = key;
          icon.textContent = slot.icons[a % slot.icons.length];
          match.textContent = `${slot.reasons[a]} × ${slot.dates[b]}`;
          gsap.fromTo(card, { rotate: -6, scale: 0.94 }, { rotate: -2, scale: 1, duration: 0.4, ease: "back.out(3)" });
        }
      };
      update(0);
      st.current = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "+=220%", pin: true, scrub: 0.6, anticipatePin: 1, onUpdate: (s) => update(s.progress) } }).scrollTrigger!;
    },
    { scope: root },
  );

  const spin = () => {
    const s = st.current;
    if (!s) return;
    const steps = slot.reasons.length - 1;
    const pick = Math.round(Math.random() * steps) / steps;
    window.__lenis?.scrollTo(s.start + (s.end - s.start) * pick, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    navigator.vibrate?.([20, 40, 20, 40, 60]);
  };

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder text-ink">
      <p className="absolute inset-x-0 top-[12vh] text-center text-[11px] font-semibold uppercase tracking-[0.2em] md:text-sm">{slot.hint}</p>
      {/* highlight bar */}
      <div className="absolute inset-x-0 top-1/2 h-[2.4rem] -translate-y-1/2 bg-sky" />
      <div className="absolute inset-x-0 top-1/2 grid -translate-y-[1.2rem] grid-cols-[1fr_auto_1fr] gap-[3vw] px-[2vw]">
        <div className="relative h-[2.4rem]">
          <ul className="ls-left absolute inset-x-0 top-0 text-right">
            {slot.reasons.map((r) => (
              <li key={r} className="flex h-[2.4rem] items-center justify-end whitespace-nowrap text-[11px] font-semibold md:text-lg [&.ls-on]:font-judge">
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="w-[30vw] md:w-[18vw]" />
        <div className="relative h-[2.4rem]">
          <ul className="ls-right absolute inset-x-0 top-0">
            {slot.dates.map((d) => (
              <li key={d} className="flex h-[2.4rem] items-center whitespace-nowrap text-[11px] font-semibold md:text-lg [&.ls-on]:font-judge">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* centre card */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="ls-card grid aspect-[4/5] w-[30vw] place-items-center rounded-2xl border-[5px] border-ink bg-[radial-gradient(circle_at_40%_30%,#3d8bff,#1f3cff_55%,#0a1a5c)] shadow-[10px_12px_0_rgba(4,10,44,0.25)] md:w-[18vw]">
          <span className="ls-icon text-[16vw] md:text-[8vw]" />
        </div>
      </div>
      <p className="ls-match absolute left-1/2 top-[calc(50%+26vw)] z-10 w-max max-w-[90vw] -translate-x-1/2 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-center font-funky text-[4.4vw] text-royal shadow-[0_3px_0_#040a2c] md:top-[calc(50%+12.5vw)] md:text-[1.5vw]" />
      <button onClick={spin} data-cursor="SPIN!" className="absolute bottom-[16vh] left-1/2 -translate-x-1/2 rounded-full border-[3px] border-ink bg-gold px-7 py-3 font-judge text-lg shadow-[0_5px_0_#040a2c] transition active:translate-y-[3px] active:shadow-[0_2px_0_#040a2c] md:bottom-[18vh]">
        SPIN 🎰
      </button>
      <h2 className="pointer-events-none absolute inset-x-0 bottom-[2vh] text-center font-judge text-[15vw] leading-none md:text-[9vw]">Love slot</h2>
    </section>
  );
}
