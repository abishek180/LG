"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { madeForUs } from "@/content/love";
import { project, skyAt, starColor, type SkyPoint, type SkySnapshot } from "@/lib/sky";

const { sky } = madeForUs;

// Our own heart constellation, in the quieter north-western sky.
// Classic parametric heart → alt/az around a centre point.
const HEART_CENTER = { alt: 42, az: 318 };
// heart shape in unit offsets (drawn upright on screen, anchored to a sky point)
const HEART: { x: number; y: number }[] = Array.from({ length: 17 }, (_, i) => {
  const t = (i / 16) * Math.PI * 2;
  return {
    x: 16 * Math.sin(t) ** 3,
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
  };
});

const lerpAz = (a: number, b: number, t: number) => {
  let d = b - a;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return a + d * t;
};
const fmtHour = (h: number) => {
  const hh = Math.floor(h) % 24;
  const mm = Math.round((h % 1) * 60);
  const ampm = hh >= 12 ? "pm" : "am";
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${ampm}`;
};

/** 🌌 The real sky above Chennai on the nights you met. */
export default function OurSky() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [night, setNight] = useState(0);
  const [hour, setHour] = useState(20); // 7pm → 2am (19 → 26)
  const [memory, setMemory] = useState<{ text: string; star: string } | null>(null);

  // live render state (mutable, no re-renders)
  const st = useRef({
    from: null as SkySnapshot | null,
    to: null as SkySnapshot | null,
    t: 1,
    rot: 0,
    heart: 0,
    visible: false,
    hit: [] as { x: number; y: number; star: string; text: string }[],
  });

  const date = useMemo(() => {
    const base = new Date(sky.nights[night].iso);
    base.setMinutes(base.getMinutes() + (hour - 20) * 60);
    return base;
  }, [night, hour]);

  // recompute the sky whenever night/time changes, then glide to it
  useEffect(() => {
    const s = st.current;
    const next = skyAt(date, sky.place.lat, sky.place.lon);
    s.from = s.to ?? next;
    s.to = next;
    s.t = s.from === next ? 1 : 0;
    gsap.to(s, { t: 1, duration: 1.1, ease: "power2.inOut", overwrite: true });
  }, [date]);

  useGSAP(
    () => {
      gsap.from(".os-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );

  // drag to turn the sky
  useEffect(() => {
    const c = canvas.current!;
    let down = false;
    let lastX = 0;
    let moved = 0;
    const s = st.current;
    const pd = (e: PointerEvent) => {
      down = true;
      lastX = e.clientX;
      moved = 0;
    };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      s.rot += dx * 0.35;
    };
    const pu = (e: PointerEvent) => {
      if (down && moved < 6) {
        const r = c.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const hit = s.hit.find((h) => Math.hypot(h.x - x, h.y - y) < 26);
        setMemory(hit ? { text: hit.text, star: hit.star } : null);
      }
      down = false;
    };
    c.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    return () => {
      c.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
    };
  }, []);

  // render loop (only while on screen)
  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const s = st.current;
    let drawnHeart = false;
    const io = new IntersectionObserver(
      ([e]) => {
        s.visible = e.isIntersecting;
        // our constellation draws itself the first time the sky is seen
        if (e.isIntersecting && !drawnHeart) {
          drawnHeart = true;
          gsap.fromTo(s, { heart: 0 }, { heart: 1, duration: 3.2, ease: "power1.inOut", delay: 0.4 });
        }
      },
      { threshold: 0.35 },
    );
    io.observe(c);
    let raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!s.visible || !s.to || !s.from) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = c.clientWidth;
      if (c.width !== Math.round(size * dpr)) c.width = c.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const R = size * 0.48;
      const t = s.t;
      if (!s.visible) return;
      s.rot += 0.004; // the sky slowly turns on its own
      const P = (a: SkyPoint, b: SkyPoint) => project({ alt: a.alt + (b.alt - a.alt) * t, az: lerpAz(a.az, b.az, t) }, cx, cy, R, s.rot);

      // dome
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, "#0b1a5e");
      g.addColorStop(0.75, "#081443");
      g.addColorStop(1, "#14287a");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // constellation lines
      ctx.strokeStyle = "rgba(124,196,255,0.22)";
      ctx.lineWidth = 1;
      const fl = s.from.lines;
      s.to.lines.forEach((seg, i) => {
        const fseg = fl[i] ?? seg;
        ctx.beginPath();
        let started = false;
        seg.forEach((p, k) => {
          const f = fseg[k] ?? p;
          const alt = f.alt + (p.alt - f.alt) * t;
          if (alt < 0) {
            started = false;
            return;
          }
          const q = P(f, p);
          if (started) ctx.lineTo(q.x, q.y);
          else ctx.moveTo(q.x, q.y);
          started = true;
        });
        ctx.stroke();
      });

      // stars
      const fs = s.from.stars;
      s.to.stars.forEach((p, i) => {
        const f = fs[i] ?? p;
        const alt = f.alt + (p.alt - f.alt) * t;
        if (alt < 0) return;
        const q = P(f, p);
        const ext = alt < 15 ? 0.45 + (alt / 15) * 0.55 : 1; // dimmer near horizon
        const rad = Math.max(0.5, (5.2 - p.mag) * 0.62);
        const tw = 0.75 + Math.sin(now * 0.003 + i * 1.7) * 0.25;
        ctx.globalAlpha = Math.min(1, ext * tw * (p.mag < 2 ? 1 : 0.85));
        ctx.fillStyle = starColor(p.bv);
        ctx.beginPath();
        ctx.arc(q.x, q.y, rad, 0, Math.PI * 2);
        ctx.fill();
        if (p.mag < 1.2) {
          ctx.globalAlpha *= 0.25;
          ctx.beginPath();
          ctx.arc(q.x, q.y, rad * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (p.name && p.mag < 1.6) {
          ctx.globalAlpha = 0.55 * ext;
          ctx.fillStyle = "#dbeaff";
          ctx.font = "10px system-ui, sans-serif";
          ctx.fillText(p.name, q.x + rad + 3, q.y + 3);
        }
      });
      ctx.globalAlpha = 1;

      // Moon & planets
      const fb = s.from.bodies;
      s.to.bodies.forEach((b, i) => {
        const f = fb[i] ?? b;
        const alt = f.alt + (b.alt - f.alt) * t;
        if (alt < 0) return;
        const q = P(f, b);
        if (b.name === "Moon") {
          const r = 9;
          ctx.fillStyle = "#1b2550";
          ctx.beginPath();
          ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
          ctx.fill();
          // lit crescent/gibbous: offset disc
          const k = (b.illum ?? 0.5) * 2 - 1;
          ctx.save();
          ctx.beginPath();
          ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = "#fff6dc";
          ctx.shadowColor = "#ffe6ad";
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(q.x, q.y, r, -Math.PI / 2, Math.PI / 2);
          ctx.ellipse(q.x, q.y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k < 0);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = "#ffd36b";
          ctx.shadowColor = "#ffd36b";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(q.x, q.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.fillStyle = "#ffe6ad";
        ctx.font = "600 11px system-ui, sans-serif";
        ctx.fillText(b.name, q.x + 12, q.y - 8);
      });
      ctx.shadowBlur = 0;

      // our constellation (drawn progressively)
      const anchor = project(HEART_CENTER, cx, cy, R, s.rot);
      const hk = R * 0.0085;
      const hp = HEART.map((p) => ({ x: anchor.x + p.x * hk, y: anchor.y + p.y * hk }));
      const segs = (hp.length - 1) * s.heart;
      ctx.strokeStyle = "rgba(245,197,107,0.85)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(hp[0].x, hp[0].y);
      for (let k = 1; k <= Math.floor(segs); k++) ctx.lineTo(hp[k].x, hp[k].y);
      const fr = segs % 1;
      const k0 = Math.floor(segs);
      if (fr > 0 && k0 + 1 < hp.length) ctx.lineTo(hp[k0].x + (hp[k0 + 1].x - hp[k0].x) * fr, hp[k0].y + (hp[k0 + 1].y - hp[k0].y) * fr);
      ctx.stroke();
      ctx.setLineDash([]);
      hp.slice(0, -1).forEach((q, k) => {
        if (k > segs) return;
        ctx.fillStyle = "#ffe6ad";
        ctx.shadowColor = "#f5c56b";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      if (s.heart > 0.95) {
        const c0 = anchor;
        ctx.fillStyle = "#f5c56b";
        ctx.font = "700 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("A ♥", c0.x, c0.y + 4);
        ctx.textAlign = "start";
      }

      // memory stars: pulsing rings on the real stars that are up
      s.hit = [];
      const pulse = 0.5 + Math.sin(now * 0.004) * 0.5;
      sky.memories.forEach((m) => {
        const idx = s.to!.stars.findIndex((x) => x.name === m.star);
        const bi = s.to!.bodies.findIndex((x) => x.name === m.star);
        let q: { x: number; y: number } | null = null;
        if (idx >= 0) {
          const p = s.to!.stars[idx];
          const f = fs[idx] ?? p;
          if (f.alt + (p.alt - f.alt) * t > 0) q = P(f, p);
        } else if (bi >= 0) {
          const p = s.to!.bodies[bi];
          const f = fb[bi] ?? p;
          if (f.alt + (p.alt - f.alt) * t > 0) q = P(f, p);
        }
        if (!q) return;
        s.hit.push({ x: q.x, y: q.y, star: m.star, text: m.text });
        ctx.strokeStyle = `rgba(255,143,184,${0.35 + pulse * 0.5})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 10 + pulse * 6, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.restore();

      // horizon ring + compass
      ctx.strokeStyle = "rgba(219,234,255,0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(219,234,255,0.75)";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      (
        [
          ["N", 0],
          ["E", 90],
          ["S", 180],
          ["W", 270],
        ] as const
      ).forEach(([l, az]) => {
        // just inside the horizon ring
        const a = ((az + s.rot) * Math.PI) / 180;
        ctx.fillText(l, cx - (R - 14) * Math.sin(a), cy - (R - 14) * Math.cos(a) + 4);
      });
      ctx.textAlign = "start";
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-[radial-gradient(70%_60%_at_50%_45%,#0b1a5e,#040a2c_75%)] px-[4vw] py-[12vh] text-white">
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 40 }).map((_, i) => (
          <span key={i} className="absolute h-[2px] w-[2px] animate-pulse rounded-full bg-white/70" style={{ left: `${(i * 53) % 100}%`, top: `${(i * 29) % 100}%`, animationDelay: `${(i % 7) * 0.3}s` }} />
        ))}
      </div>

      <div className="relative grid items-center gap-[5vh] md:grid-cols-[1fr_auto] md:gap-[4vw]">
        <div className="flex flex-col gap-5 md:max-w-[34vw]">
          <p className="os-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Made only for us · Chennai</p>
          <h2 className="os-in font-mega text-[16vw] uppercase leading-[0.85] md:text-[7vw]">{sky.title}</h2>
          <p className="os-in text-lg text-ice/80 md:text-xl">{sky.intro}</p>

          <div className="os-in flex gap-2">
            {sky.nights.map((n, i) => (
              <button
                key={n.label}
                onClick={() => setNight(i)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${night === i ? "bg-[linear-gradient(135deg,#ffe6ad,#f5c56b)] text-ink" : "glass text-white"}`}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="os-in">
            <div className="mb-1 flex justify-between text-xs uppercase tracking-widest text-ice/60">
              <span>Time of night</span>
              <span className="font-bold text-champagne">{fmtHour(hour)}</span>
            </div>
            <input
              type="range"
              min={19}
              max={26}
              step={0.25}
              value={hour}
              onChange={(e) => setHour(+e.target.value)}
              className="w-full accent-[#f5c56b]"
              aria-label="Time of night"
            />
          </div>

          <p className="os-in text-sm text-ice/60">
            Drag to turn the sky · tap a <span className="text-[#ff8fb8]">pink ring</span> to open a memory · {sky.constellation}
          </p>

          <div className={`glass min-h-[96px] rounded-[24px] p-5 transition-opacity duration-500 ${memory ? "opacity-100" : "opacity-60"}`}>
            {memory ? (
              <>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#ff8fb8]">✦ {memory.star}</p>
                <p className="mt-1 font-funky text-xl leading-snug md:text-2xl">{memory.text}</p>
              </>
            ) : (
              <p className="text-sm text-ice/70">Tap a glowing pink ring in the sky…</p>
            )}
          </div>
        </div>

        <div className="os-in mx-auto">
          <canvas ref={canvas} className="aspect-square w-[92vw] cursor-grab touch-pan-y md:w-[min(46vw,78vh)]" aria-label="Interactive star map of Chennai" />
        </div>
      </div>
    </section>
  );
}
