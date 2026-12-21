"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export type Tile = { e: string; bg: string };

const DEFAULT_TILES: Tile[] = [
  { e: "💙", bg: "#1f3cff" },
  { e: "💛", bg: "#f5c56b" },
  { e: "🩵", bg: "#7cc4ff" },
  { e: "✨", bg: "#0a1a5c" },
  { e: "😘", bg: "#ff8fb8" },
  { e: "🌸", bg: "#ffe6ad" },
];

/**
 * matvoyce-style cursor trail: little tilted sticker cards pop out under the
 * pointer as it moves across the parent element, then shrink away.
 * (Taps also spawn a small burst on phones.)
 */
export default function ImageTrail({ tiles = DEFAULT_TILES, gap = 90 }: { tiles?: Tile[]; gap?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current!;
    const host = layer.parentElement!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lx = -999;
    let ly = -999;
    let n = 0;
    let live = 0;

    const spawn = (x: number, y: number) => {
      if (live > 9) return;
      const t = tiles[n++ % tiles.length];
      const r = layer.getBoundingClientRect();
      const d = document.createElement("div");
      const size = window.innerWidth < 768 ? 74 : 118;
      Object.assign(d.style, {
        position: "absolute",
        left: `${x - r.left - size / 2}px`,
        top: `${y - r.top - size * 0.62}px`,
        width: `${size}px`,
        height: `${size * 1.24}px`,
        background: t.bg,
        border: "4px solid #fff",
        borderRadius: "14px",
        display: "grid",
        placeItems: "center",
        fontSize: `${size * 0.5}px`,
        boxShadow: "0 8px 0 rgba(4,10,44,.3), 0 20px 30px -12px rgba(4,10,44,.6)",
      });
      d.textContent = t.e;
      layer.appendChild(d);
      live++;
      gsap
        .timeline({ onComplete: () => (d.remove(), live--) })
        .fromTo(d, { scale: 0, rotate: gsap.utils.random(-30, 30) }, { scale: 1, rotate: gsap.utils.random(-14, 14), duration: 0.45, ease: "back.out(2.2)" })
        .to(d, { scale: 0, y: 30, duration: 0.4, ease: "power2.in" }, 0.75);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < gap) return;
      lx = e.clientX;
      ly = e.clientY;
      spawn(e.clientX, e.clientY);
    };
    const tap = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      for (let i = 0; i < 3; i++) spawn(e.clientX + gsap.utils.random(-60, 60), e.clientY + gsap.utils.random(-50, 50));
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", tap);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", tap);
    };
  }, [tiles, gap]);

  return <div ref={ref} className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden />;
}
