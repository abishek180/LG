"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { anniversary } from "@/content/love";

/** Gold foil she scratches off with a finger / mouse. */
function ScratchCard({ icon, title, body, index }: { icon: string; title: string; body: string; index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let drawing = false;
    let last: [number, number] | null = null;
    let strokes = 0;

    const paintFoil = () => {
      const w = c.clientWidth;
      const h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#b8862f");
      g.addColorStop(0.3, "#ffe6ad");
      g.addColorStop(0.5, "#f5c56b");
      g.addColorStop(0.7, "#fff6dc");
      g.addColorStop(1, "#c99a3c");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // glitter
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.5})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
      }
      ctx.fillStyle = "rgba(90,60,10,0.75)";
      ctx.textAlign = "center";
      ctx.font = "700 15px system-ui, sans-serif";
      ctx.fillText("SCRATCH ME", w / 2, h / 2 - 6);
      ctx.font = "26px serif";
      ctx.fillText("💛", w / 2, h / 2 + 26);
    };
    paintFoil();

    const pos = (e: PointerEvent): [number, number] => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const scratch = (p: [number, number]) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(...(last ?? p));
      ctx.lineTo(...p);
      ctx.stroke();
      last = p;
      // check coverage every few strokes (cheap: sampled pixels)
      if (++strokes % 8 === 0) {
        const data = ctx.getImageData(0, 0, c.width, c.height).data;
        let clear = 0;
        let total = 0;
        for (let i = 3; i < data.length; i += 4 * 40) {
          total++;
          if (data[i] < 40) clear++;
        }
        if (clear / total > 0.5) reveal();
      }
    };
    const down = (e: PointerEvent) => {
      drawing = true;
      last = null;
      c.setPointerCapture(e.pointerId);
      scratch(pos(e));
    };
    const move = (e: PointerEvent) => drawing && scratch(pos(e));
    const up = () => {
      drawing = false;
      last = null;
    };
    let done = false;
    const reveal = () => {
      if (done) return;
      done = true;
      gsap.to(c, { opacity: 0, duration: 0.5, onComplete: () => setRevealed(true) });
      gsap.fromTo(wrap.current, { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
      // little burst of hearts
      const r = wrap.current!.getBoundingClientRect();
      for (let i = 0; i < 12; i++) {
        const s = document.createElement("span");
        s.textContent = i % 2 ? "💛" : "💙";
        Object.assign(s.style, { position: "fixed", left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, zIndex: "70", pointerEvents: "none", fontSize: "20px" });
        document.body.appendChild(s);
        const a = Math.random() * Math.PI * 2;
        gsap.to(s, { x: Math.cos(a) * 120, y: Math.sin(a) * 120 - 40, opacity: 0, duration: 1, ease: "power3.out", onComplete: () => s.remove() });
      }
    };

    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div ref={wrap} className="lc-card relative aspect-[5/3] w-full overflow-hidden rounded-[24px] shadow-[0_24px_50px_-24px_rgba(245,197,107,0.7)]">
      {/* coupon underneath */}
      <div className="absolute inset-0 flex items-center gap-4 bg-white p-5 text-ink md:p-6">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-ice text-4xl md:h-20 md:w-20 md:text-5xl">{icon}</div>
        <div className="min-w-0 text-left">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-royal">Love coupon #{index + 1}</p>
          <p className="font-funky text-xl leading-tight md:text-2xl">{title}</p>
          <p className="mt-1 text-sm text-ink/70">{body}</p>
        </div>
        {/* ticket notches */}
        <span className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#0a1a5c]" />
        <span className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#0a1a5c]" />
        {revealed && <span className="absolute right-4 top-3 rotate-12 rounded-md border-2 border-royal px-2 text-xs font-bold text-royal">VALID FOREVER</span>}
      </div>
      {/* gold foil */}
      <canvas ref={canvas} className="absolute inset-0 h-full w-full cursor-grab touch-none" aria-label={`Scratch to reveal coupon ${index + 1}`} />
    </div>
  );
}

/** 🎟️ Anniversary gift: scratch-to-reveal love coupons. */
export default function LoveCoupons() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".lc-in", { y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(".lc-card", { y: 80, rotate: (i) => (i % 2 ? 4 : -4), opacity: 0, stagger: 0.12, duration: 0.9, ease: "back.out(1.5)", scrollTrigger: { trigger: ".lc-grid", start: "top 80%" } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-[radial-gradient(80%_60%_at_50%_0%,#14287a,#0a1a5c_55%,#040a2c)] px-[4vw] py-[14vh] text-white">
      <div className="mb-[6vh] flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="lc-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Your anniversary gift</p>
          <h2 className="lc-in font-mega text-[15vw] uppercase leading-[0.85] md:text-[7.5vw]">
            Love <span className="gold-shine">coupons</span>
          </h2>
        </div>
        <p className="lc-in max-w-md text-lg text-ice/80 md:text-xl">
          Scratch the gold to reveal your gifts. Screenshot them. They never expire, and I can&apos;t say no. 😌
        </p>
      </div>
      <div className="lc-grid grid gap-5 md:grid-cols-2 md:gap-6">
        {anniversary.coupons.map((c, i) => (
          <ScratchCard key={c.title} index={i} {...c} />
        ))}
      </div>
    </section>
  );
}
