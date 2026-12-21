"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; vy: number; sway: number; ph: number };

/** Lightweight 2D snowfall. Pointer position blows wind; `window` event "snow:burst" adds a puff. */
export default function SnowCanvas({ density = 1, className = "" }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const host = cv.parentElement!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let wind = 0;
    let windTarget = 0;
    let visible = true;
    let raf = 0;
    let last = performance.now();

    const make = (y = Math.random() * H): Flake => ({ x: Math.random() * W, y, r: 0.8 + Math.random() * 2.6, vy: 22 + Math.random() * 50, sway: 8 + Math.random() * 22, ph: Math.random() * 6.28 });
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = host.clientWidth;
      H = host.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      const n = Math.round(((W * H) / 9000) * density * (W < 768 ? 0.6 : 1));
      flakes = Array.from({ length: Math.min(420, n) }, () => make());
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      windTarget = ((e.clientX - r.left) / r.width - 0.5) * 120;
    };
    const onLeave = () => (windTarget = 0);
    const onBurst = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      const r = host.getBoundingClientRect();
      for (let i = 0; i < 40; i++) {
        const f = make(y - r.top);
        f.x = x - r.left + (Math.random() - 0.5) * 120;
        f.vy = -40 - Math.random() * 120; // shoots up, then falls
        flakes.push(f);
      }
      if (flakes.length > 600) flakes.splice(0, flakes.length - 600);
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("snow:burst", onBurst);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      wind += (windTarget - wind) * Math.min(1, dt * 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      for (const f of flakes) {
        if (!reduce) {
          f.vy += (40 - f.vy) * Math.min(1, dt * 1.5); // relax to terminal speed
          f.y += f.vy * dt * (0.6 + f.r / 4);
          f.ph += dt * 1.3;
          f.x += (Math.sin(f.ph) * f.sway + wind * (f.r / 2)) * dt;
        }
        if (f.y > H + 6) Object.assign(f, make(-6));
        if (f.x > W + 6) f.x = -6;
        if (f.x < -6) f.x = W + 6;
        ctx.globalAlpha = 0.35 + f.r / 5;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("snow:burst", onBurst);
    };
  }, [density]);

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}

export const snowBurst = (x: number, y: number) => window.dispatchEvent(new CustomEvent("snow:burst", { detail: { x, y } }));
