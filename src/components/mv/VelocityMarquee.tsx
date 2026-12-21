"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { retainVelocity, scrollVelocity } from "@/lib/echo";

function Band({ items, tone, rotate, dir }: { items: string[]; tone: "gold" | "royal"; rotate: number; dir: 1 | -1 }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!;
    let x = 0;
    let heading = 1;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const release = retainVelocity();
    const tick = (_t: number, dtMs: number) => {
      if (!visible) return;
      const v = scrollVelocity();
      if (Math.abs(v) > 0.5) heading = v > 0 ? 1 : -1; // flips with scroll direction
      const half = el.scrollWidth / 2;
      x -= (1.2 + Math.abs(v) * 0.9) * heading * dir * (dtMs / 16.7);
      x = ((x % half) - half) % half;
      el.style.transform = `translate3d(${x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      release();
    };
  }, [dir]);

  const row = items.flatMap((t, i) => [
    <span key={`t${i}`} className="px-[2vw]">
      {t}
    </span>,
    <span key={`s${i}`} className={`sticker mx-[1vw] h-[1.1em] w-[1.1em] text-[0.55em] ${tone === "gold" ? "bg-royal" : "bg-gold"}`} aria-hidden>
      {i % 2 ? "💙" : "✦"}
    </span>,
  ]);

  return (
    <div className={`border-y-4 border-ink py-[1.2vw] ${tone === "gold" ? "bg-gold text-ink" : "bg-royal text-powder"}`} style={{ rotate: `${rotate}deg` }}>
      <div ref={track} className="will-move flex w-max items-center font-judge text-[9vw] md:text-[5vw]">
        {row}
        {row}
      </div>
    </div>
  );
}

/** Two crossing tilted bands whose speed and direction follow her scrolling. */
export default function VelocityMarquee({ items }: { items: string[] }) {
  return (
    <div className="relative z-10 -mx-[5vw] grid w-[110vw] overflow-hidden bg-powder py-[10vw] md:py-[6vw]" aria-hidden>
      <div className="col-start-1 row-start-1">
        <Band items={items} tone="royal" rotate={2.5} dir={-1} />
      </div>
      <div className="col-start-1 row-start-1">
        <Band items={items} tone="gold" rotate={-2.5} dir={1} />
      </div>
    </div>
  );
}
