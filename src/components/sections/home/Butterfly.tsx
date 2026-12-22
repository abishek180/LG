"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { heartState } from "@/components/three/GlassHeart";

const BLUES = ["#1f3cff", "#3d8bff", "#7cc4ff", "#dbeaff", "#f5c56b"];
const TRAIL = 40;
const BURST_AT = 0.3; // hero scroll progress where the butterfly reaches the heart
const CHARGE_FROM = 0.02;

type P = { x: number; y: number; vx: number; vy: number; life: number; kind: "star" | "heart" | "bit"; c: string; s: number; spin: number };

/** A blue butterfly drawn with canvas paths; `flap` 0..1 folds the wings */
function drawButterfly(ctx: CanvasRenderingContext2D, size: number, flap: number) {
  const s = size / 100;
  const open = 0.25 + 0.75 * flap; // wings fold toward the body
  const wing = (side: 1 | -1) => {
    ctx.save();
    ctx.scale(side * open, 1);
    // upper wing
    const g1 = ctx.createRadialGradient(18 * s, -16 * s, 2 * s, 22 * s, -14 * s, 40 * s);
    g1.addColorStop(0, "#dbeaff");
    g1.addColorStop(0.35, "#7cc4ff");
    g1.addColorStop(0.75, "#1f3cff");
    g1.addColorStop(1, "#0a1a5c");
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.moveTo(2 * s, -4 * s);
    ctx.bezierCurveTo(14 * s, -44 * s, 50 * s, -46 * s, 46 * s, -18 * s);
    ctx.bezierCurveTo(44 * s, -4 * s, 22 * s, 2 * s, 2 * s, 2 * s);
    ctx.fill();
    ctx.strokeStyle = "#040a2c";
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();
    // lower wing
    const g2 = ctx.createRadialGradient(16 * s, 16 * s, 2 * s, 18 * s, 18 * s, 28 * s);
    g2.addColorStop(0, "#a9d2ff");
    g2.addColorStop(0.6, "#3d8bff");
    g2.addColorStop(1, "#0a1a5c");
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(2 * s, 2 * s);
    ctx.bezierCurveTo(26 * s, 4 * s, 38 * s, 22 * s, 26 * s, 34 * s);
    ctx.bezierCurveTo(16 * s, 42 * s, 6 * s, 26 * s, 2 * s, 8 * s);
    ctx.fill();
    ctx.stroke();
    // gold spots
    ctx.fillStyle = "#ffe6ad";
    ctx.beginPath();
    ctx.arc(34 * s, -24 * s, 3.4 * s, 0, Math.PI * 2);
    ctx.arc(22 * s, 22 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  wing(1);
  wing(-1);
  // body + antennae
  ctx.fillStyle = "#040a2c";
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 3 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#040a2c";
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.moveTo(-1 * s, -11 * s);
  ctx.quadraticCurveTo(-8 * s, -24 * s, -12 * s, -26 * s);
  ctx.moveTo(1 * s, -11 * s);
  ctx.quadraticCurveTo(8 * s, -24 * s, 12 * s, -26 * s);
  ctx.stroke();
  ctx.fillStyle = "#f5c56b";
  ctx.beginPath();
  ctx.arc(-12 * s, -26 * s, 2 * s, 0, Math.PI * 2);
  ctx.arc(12 * s, -26 * s, 2 * s, 0, Math.PI * 2);
  ctx.fill();
}

/** 4-point twinkle star */
function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rr = i % 2 ? r * 0.3 : r;
    const a = (i / 8) * Math.PI * 2;
    if (i) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * A blue butterfly flutters around the hero, leaving a soft blue glow trail
 * with twinkling stars and little hearts. When she scrolls, it flies into the
 * glass heart and bursts it into blue + gold sparkles, then flutters away.
 * Scrolling back up brings the heart back.
 */
export default function Butterfly() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const host = cv.parentElement!;
    const heart = host.querySelector<HTMLElement>(".hero-heart-inner");
    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let burst = false;
    let last = performance.now();
    let t = 0;
    let dirAngle = 0;
    const trail: { x: number; y: number }[] = [];
    const parts: P[] = [];

    // blue heart sprite (emoji drawn once)
    const hs = document.createElement("canvas");
    hs.width = hs.height = 64;
    const hg = hs.getContext("2d")!;
    hg.font = "52px serif";
    hg.textAlign = "center";
    hg.textBaseline = "middle";
    hg.fillText("💙", 32, 36);

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = host.clientWidth;
      H = host.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);

    const explode = (x: number, y: number) => {
      const n = W < 768 ? 70 : 120;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 160 + Math.random() * 480;
        const kind = i % 5 === 0 ? "heart" : i % 3 === 0 ? "star" : "bit";
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: 1, kind, c: BLUES[i % BLUES.length], s: kind === "star" ? 6 + Math.random() * 6 : 4 + Math.random() * 5, spin: Math.random() * 6 });
      }
      // swell inside the 3D scene + fade the wrapper (never scale the canvas
      // wrapper: the WebGL canvas measures its box and would resize)
      gsap.to(heartState, { pop: 1, duration: 0.35, ease: "power3.out", overwrite: true });
      if (heart) gsap.to(heart, { opacity: 0, duration: 0.35, ease: "power2.in", overwrite: true });
      navigator.vibrate?.([30, 30, 60]);
    };
    const restore = () => {
      gsap.to(heartState, { pop: 0, duration: 0.6, ease: "back.out(1.6)", overwrite: true });
      if (heart) gsap.to(heart, { opacity: 1, duration: 0.5, overwrite: true });
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      t += dt;
      const p = heartState.progress;
      const cx = W / 2;
      const cy = H * 0.47;

      // idle: a lazy, fluttery figure-8 around the heart and the name
      const ix = cx + Math.sin(t * 0.5) * W * 0.4 + Math.sin(t * 3.1) * 6;
      const iy = cy + Math.sin(t * 1.0) * H * 0.27 + Math.sin(t * 4.3) * 10;
      const k = gsap.utils.clamp(0, 1, (p - CHARGE_FROM) / (BURST_AT - CHARGE_FROM));
      const e = k * k * (3 - 2 * k);
      let x = ix + (cx - ix) * e;
      let y = iy + (cy - iy) * e;
      if (p >= BURST_AT) {
        const f = gsap.utils.clamp(0, 1, (p - BURST_AT) / 0.18);
        x = cx + (W + 120 - cx) * f * f;
        y = cy + (-140 - cy) * f;
      }
      if (p >= BURST_AT && !burst) {
        burst = true;
        explode(cx, cy);
      } else if (p < BURST_AT - 0.02 && burst) {
        burst = false;
        restore();
      }

      const prev = trail[trail.length - 1];
      if (prev) {
        const dx = x - prev.x;
        const dy = y - prev.y;
        if (Math.hypot(dx, dy) > 0.6) {
          // gently bank toward the flight direction
          const target = gsap.utils.clamp(-0.5, 0.5, Math.atan2(dy, Math.abs(dx) + 1) * 0.6) * Math.sign(dx || 1);
          dirAngle += (target - dirAngle) * Math.min(1, dt * 6);
        }
      }
      trail.push({ x, y });
      if (trail.length > TRAIL) trail.shift();

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // soft blue glow tail
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? "#dbeaff" : "#3d8bff";
        ctx.lineWidth = pass ? 3 : W < 768 ? 12 : 18;
        for (let i = 1; i < trail.length; i++) {
          ctx.globalAlpha = (i / trail.length) * (pass ? 1 : 0.35);
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // stars and hearts drift off the tail
      if (trail.length > 8 && Math.random() < 0.4) {
        const s = trail[Math.floor(Math.random() * (trail.length - 4))];
        const heartBit = Math.random() < 0.35;
        parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 30, vy: 10 + Math.random() * 30, life: 1, kind: heartBit ? "heart" : "star", c: Math.random() < 0.3 ? "#f5c56b" : "#7cc4ff", s: heartBit ? 13 + Math.random() * 5 : 6 + Math.random() * 6, spin: Math.random() * 6 });
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const q = parts[i];
        q.life -= dt * (q.kind === "bit" ? 0.7 : 0.9);
        if (q.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        if (q.kind === "bit") q.vy += 520 * dt;
        q.vx *= Math.pow(0.4, dt);
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.spin += dt * 3;
        ctx.globalAlpha = Math.min(1, q.life * 1.4);
        if (q.kind === "heart") ctx.drawImage(hs, q.x - q.s, q.y - q.s, q.s * 2, q.s * 2);
        else if (q.kind === "star") drawStar(ctx, q.x, q.y, q.s * (0.6 + 0.4 * Math.sin(q.spin * 2)), q.c, q.spin);
        else {
          ctx.fillStyle = q.c;
          ctx.fillRect(q.x, q.y, q.s, q.s * 0.6);
        }
      }
      ctx.globalAlpha = 1;

      // the butterfly (wings flap fast, faster while it charges)
      const size = (W < 768 ? 62 : 92) * (1 + e * 0.4);
      const flap = Math.abs(Math.cos(t * (13 + e * 8)));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(dirAngle);
      ctx.shadowColor = "rgba(61,139,255,0.6)";
      ctx.shadowBlur = 14;
      drawButterfly(ctx, size, flap);
      ctx.restore();
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      heartState.pop = 0;
      if (heart) gsap.set(heart, { clearProps: "opacity" });
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-[15] h-full w-full" aria-hidden />;
}
