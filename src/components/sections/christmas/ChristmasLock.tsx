"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import TransitionLink from "@/components/nav/TransitionLink";
import SnowCanvas, { snowBurst } from "./SnowCanvas";
import { useNow } from "@/lib/time";
import { whenRevealed } from "@/lib/loading";
import { christmas, pageByHref } from "@/content/occasions";

const { lock } = christmas;
const OPENS = new Date(pageByHref("/christmas")!.unlocks!).getTime();
const pad = (n: number) => String(n).padStart(2, "0");

/** "Not yet, Chellakutty 😤": countdown to Christmas morning + a gift she can shake (but not open). */
export default function ChristmasLock() {
  const root = useRef<HTMLElement>(null);
  const gift = useRef<HTMLButtonElement>(null);
  const now = useNow();
  const [line, setLine] = useState(lock.sub);
  const shakes = useRef(0);

  const ms = Math.max(0, OPENS - now);
  const parts = now
    ? [
        { n: Math.floor(ms / 86400000), l: "Days" },
        { n: Math.floor((ms % 86400000) / 3600000), l: "Hours" },
        { n: Math.floor((ms % 3600000) / 60000), l: "Mins" },
        { n: Math.floor((ms % 60000) / 1000), l: "Secs" },
      ]
    : ["Days", "Hours", "Mins", "Secs"].map((l) => ({ n: -1, l }));

  useGSAP(
    () => {
      const tl = gsap
        .timeline({ paused: true })
        .fromTo(".lk-w", { yPercent: 110, skewX: -10 }, { yPercent: 0, skewX: 0, stagger: 0.12, duration: 1.1, ease: "expo.out" })
        .fromTo(".lk-box", { scale: 0, rotate: -30 }, { scale: 1, rotate: (i) => [-6, 4, -3, 7][i], stagger: 0.08, duration: 0.8, ease: "back.out(2)" }, 0.4)
        .fromTo(".lk-gift", { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "back.out(1.6)" }, 0.6)
        .fromTo(".lk-fade", { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.6 }, 0.8);
      const off = whenRevealed(() => tl.play());
      gsap.to(".lk-gift-in", { rotate: 4, duration: 0.18, repeat: -1, yoyo: true, repeatDelay: 2.4, ease: "sine.inOut" });
      return off;
    },
    { scope: root },
  );

  const shake = (e: React.PointerEvent) => {
    navigator.vibrate?.([30, 40, 30]);
    gsap.fromTo(gift.current, { rotate: 0 }, { keyframes: { rotate: [-14, 12, -10, 8, -4, 0] }, duration: 0.6, ease: "none" });
    gsap.fromTo(gift.current, { scale: 1 }, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1 });
    snowBurst(e.clientX, e.clientY);
    setLine(lock.shakes[shakes.current++ % lock.shakes.length]);
  };

  return (
    <section ref={root} className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(90%_70%_at_50%_20%,#1f3cff_0%,#0a1a5c_50%,#040a2c_100%)] px-[4vw] pb-[10vh] pt-[16vh] text-center text-powder">
      <SnowCanvas />
      <p className="lk-fade relative text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">🔒 {lock.kicker} · opens 25 Dec, 12:00 AM</p>

      <h1 className="relative mt-4">
        {lock.title.map((t, i) => (
          <span key={t} className={`block overflow-hidden px-[0.08em] pb-[0.12em] ${i ? "text-[7vw]" : "text-[11vw]"}`}>
            <span className="lk-w block font-judge">
              <EchoText>{t}</EchoText>
            </span>
          </span>
        ))}
      </h1>

      <div className="relative mt-[5vh] grid grid-cols-4 gap-[2.5vw] md:gap-[1.6vw]">
        {parts.map((p) => (
          <div key={p.l} className="lk-box rounded-2xl border-4 border-white bg-gold px-[2.4vw] py-[2vw] text-ink shadow-[0_8px_0_#040a2c] md:rounded-3xl md:px-[1.8vw] md:py-[1.2vw]">
            <div className="font-judge text-[10vw] tabular-nums md:text-[5vw]">{p.n < 0 ? "--" : pad(p.n)}</div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] md:text-xs">{p.l}</div>
          </div>
        ))}
      </div>

      <button ref={gift} onPointerDown={shake} className="lk-gift relative mt-[6vh] touch-manipulation" aria-label="Shake the gift">
        <svg viewBox="0 0 120 120" className="lk-gift-in w-[34vw] max-w-[180px] drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)]">
          <rect x="14" y="48" width="92" height="64" rx="8" fill="#1f3cff" stroke="#fff" strokeWidth="4" />
          <rect x="8" y="34" width="104" height="20" rx="6" fill="#3d8bff" stroke="#fff" strokeWidth="4" />
          <rect x="52" y="34" width="16" height="78" fill="#f5c56b" />
          <path d="M60 34 C 40 8, 20 22, 40 32 Z M60 34 C 80 8, 100 22, 80 32 Z" fill="#f5c56b" stroke="#fff" strokeWidth="3" />
          <text x="60" y="92" textAnchor="middle" fontSize="18" fill="#fff" fontWeight="900">25</text>
        </svg>
      </button>
      <p className="lk-fade relative mt-4 min-h-[2.6em] max-w-md font-funky text-[6vw] leading-tight text-champagne md:text-[2vw]">{line}</p>
      <p className="lk-fade relative mt-1 text-xs text-ice/60">Tap the gift. It won&apos;t open. (Yet.)</p>

      <TransitionLink href="/anniversary" className="lk-fade roll-host relative mt-8 rounded-full border-2 border-gold/60 px-5 py-2 text-sm text-champagne transition hover:bg-gold hover:text-ink">
        Meanwhile, relive our anniversary 💍 →
      </TransitionLink>
    </section>
  );
}
