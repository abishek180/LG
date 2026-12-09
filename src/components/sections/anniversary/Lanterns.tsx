"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { anniversary } from "@/content/love";

// ── her released wishes, kept in localStorage ───────────────────
const KEY = "anniv-lanterns";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const getSnap = () => localStorage.getItem(KEY) ?? "[]";
const getServerSnap = () => "[]";
const saveWish = (w: string) => {
  const list: string[] = JSON.parse(getSnap());
  localStorage.setItem(KEY, JSON.stringify([...list, w].slice(-12)));
  listeners.forEach((l) => l());
};

// deterministic scatter for lantern positions
const spot = (i: number) => ({
  left: 6 + ((i * 37) % 82),
  top: 26 + ((i * 53) % 38),
  scale: 0.75 + ((i * 29) % 30) / 100,
});

function Lantern({ text, mine, i }: { text: string; mine?: boolean; i: number }) {
  const s = spot(i + (mine ? 3 : 0));
  return (
    <div
      className={`ln-lantern ${mine ? "ln-mine" : ""} absolute flex w-[26vw] flex-col items-center md:w-[14vw]`}
      style={{ left: `${s.left}%`, top: `${s.top}%`, transform: `translateX(-50%) scale(${s.scale})` }}
    >
      <div className="relative h-16 w-11 rounded-t-[45%] rounded-b-[18%] bg-[linear-gradient(180deg,#ffe6ad,#ffb347_55%,#ff7a3d)] shadow-[0_0_40px_10px_rgba(255,179,71,0.45)] md:h-20 md:w-14">
        <span className="absolute bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 animate-pulse rounded-full bg-[#fff6dc] shadow-[0_0_14px_6px_#ffd36b]" />
        <span className="absolute inset-x-1 top-1 h-[2px] rounded bg-white/50" />
      </div>
      <p className={`mt-2 text-center text-[10px] leading-snug md:text-sm ${mine ? "font-semibold text-champagne" : "text-white/75"}`}>{text}</p>
    </div>
  );
}

/** 🏮 Write a wish, release a lantern into the night sky. */
export default function Lanterns() {
  const root = useRef<HTMLElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const [wish, setWish] = useState("");
  const raw = useSyncExternalStore(subscribe, getSnap, getServerSnap);
  const mine: string[] = JSON.parse(raw);
  const prevCount = useRef(mine.length);

  useGSAP(
    () => {
      gsap.from(".ln-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(".ln-lantern", { y: 200, opacity: 0, stagger: 0.15, duration: 2, ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 60%" } });
    },
    { scope: root },
  );

  // gentle bobbing for every lantern, only while on screen
  useEffect(() => {
    const els = gsap.utils.toArray<HTMLElement>(".ln-lantern", sky.current);
    const tweens = els.map((el, i) => gsap.to(el, { y: -18 - (i % 3) * 8, rotate: i % 2 ? 3 : -3, duration: 2.6 + (i % 4) * 0.5, repeat: -1, yoyo: true, ease: "sine.inOut" }));
    // newly released one floats up from the bottom
    if (mine.length > prevCount.current) {
      const newest = els[els.length - 1];
      gsap.fromTo(newest, { y: () => window.innerHeight * 0.7, opacity: 0, scale: 0.5 }, { y: 0, opacity: 1, scale: 1, duration: 3, ease: "power2.out" });
    }
    prevCount.current = mine.length;
    return () => tweens.forEach((t) => t.kill());
  }, [mine.length]);

  const release = () => {
    const w = wish.trim();
    if (!w) return;
    saveWish(w.slice(0, 60));
    setWish("");
  };

  return (
    <section ref={root} className="relative h-svh min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#02061c_0%,#071233_55%,#14287a_100%)] text-white">
      {/* stars */}
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 60 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-[2px] w-[2px] animate-pulse rounded-full bg-white"
            style={{ left: `${(i * 47) % 100}%`, top: `${(i * 71) % 75}%`, opacity: 0.3 + (i % 5) * 0.12, animationDelay: `${(i % 6) * 0.4}s` }}
          />
        ))}
      </div>
      {/* moon */}
      <div className="pointer-events-none absolute right-[8vw] top-[10vh] h-20 w-20 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff6dc,#ffe6ad_60%,#f5c56b)] shadow-[0_0_80px_20px_rgba(255,230,173,0.25)] md:h-28 md:w-28" />

      <div className="relative z-10 px-[4vw] pt-[10vh]">
        <p className="ln-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Wishes for year {anniversary.chapters.length + 1}</p>
        <h2 className="ln-in font-funky text-[10vw] leading-tight md:text-[4.5vw]">Release a lantern</h2>
      </div>

      {/* lantern sky */}
      <div ref={sky} className="absolute inset-0">
        {anniversary.wishes.map((w, i) => (
          <Lantern key={`p${i}`} text={w} i={i} />
        ))}
        {mine.map((w, i) => (
          <Lantern key={`m${i}`} text={w} mine i={anniversary.wishes.length + i} />
        ))}
      </div>

      {/* wish input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          release();
        }}
        className="ln-in absolute inset-x-[4vw] bottom-[6vh] z-20 mx-auto flex max-w-2xl gap-2 rounded-full p-1.5 glass"
      >
        <input
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          maxLength={60}
          placeholder="Write a wish for us, Chellakutty…"
          className="min-w-0 flex-1 bg-transparent px-4 text-base text-white placeholder:text-ice/50 focus:outline-none"
          aria-label="Your wish"
        />
        <button type="submit" className="shrink-0 rounded-full bg-[linear-gradient(135deg,#ffe6ad,#f5c56b)] px-5 py-3 font-bold text-ink transition hover:scale-105 active:scale-95">
          Release 🏮
        </button>
      </form>
    </section>
  );
}
