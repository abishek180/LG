"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Fireworks, GOLD, MIX } from "@/lib/fireworks";
import { ordinal, useYearsTogether } from "@/lib/anniversary";
import { anniversary } from "@/content/love";

const TAPS_FOR_WORDS = 5;

/** 🎆 Tap to launch fireworks; after a few taps the sparks spell it out. */
export default function FireworksFinale() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fw = useRef<Fireworks | null>(null);
  const taps = useRef(0);
  const [count, setCount] = useState(0);
  const [spelled, setSpelled] = useState(false);
  const years = useYearsTogether();

  useEffect(() => {
    fw.current = new Fireworks(canvas.current!);
    return () => fw.current?.destroy();
  }, []);

  useGSAP(
    () => {
      gsap.from(".ff-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      // a welcome volley the first time she arrives
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 40%", once: true } }).add(() => {
        const f = fw.current!;
        [0, 300, 650].forEach((d, i) => setTimeout(() => f.rocket(f.w * (0.25 + i * 0.25), f.h * 0.3, i === 1 ? GOLD : MIX), d));
      });
    },
    { scope: root },
  );

  const spellWords = () => {
    const f = fw.current!;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-anton").trim() || "Impact, sans-serif";
    const words = ["HAPPY", ordinal(years).toUpperCase(), "ANNIVERSARY"];
    f.text(words, font, GOLD, 3.6);
    setTimeout(() => {
      setSpelled(true);
      gsap.fromTo(".ff-final", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1.8)" });
    }, 4200);
  };

  const onTap = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = Math.min(e.clientY - r.top, r.height * 0.7);
    taps.current += 1;
    setCount(taps.current);
    if (taps.current === TAPS_FOR_WORDS) spellWords();
    else fw.current!.rocket(x, y, taps.current % 2 ? GOLD : MIX);
  };

  return (
    <section
      ref={root}
      onPointerDown={onTap}
      className="relative h-svh min-h-[600px] w-full cursor-pointer select-none overflow-hidden bg-[radial-gradient(90%_70%_at_50%_100%,#14287a,#040a2c_70%)] text-white"
    >
      {/* city-light horizon */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-[linear-gradient(0deg,#02061c,transparent)]" />
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div className="pointer-events-none absolute inset-x-0 top-[9vh] z-10 flex flex-col items-center gap-2 px-6 text-center">
        <p className="ff-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">The grand finale</p>
        <p className="ff-in font-funky text-2xl md:text-4xl">{anniversary.fireworks.hint}</p>
        {!spelled && (
          <div className="ff-in mt-2 flex gap-2" aria-hidden>
            {Array.from({ length: TAPS_FOR_WORDS }).map((_, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full transition-colors ${i < count ? "bg-gold" : "bg-white/25"}`} />
            ))}
          </div>
        )}
      </div>

      <p className="ff-final pointer-events-none absolute inset-x-0 bottom-[12vh] z-10 px-6 text-center font-funky text-[8vw] text-white opacity-0 drop-shadow-[0_6px_30px_#1f3cff] md:text-[3.6vw]">
        {anniversary.fireworks.final}
      </p>
    </section>
  );
}
