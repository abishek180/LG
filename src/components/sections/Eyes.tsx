"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { eyesLines } from "@/content/love";

const ALMOND = "M12 70 C 60 6, 180 6, 228 70 C 180 130, 60 130, 12 70 Z";
const HEART_PUPIL = "M120 82 C 104 72, 104 58, 113 57 C 117 56.5, 119.5 59, 120 61.5 C 120.5 59, 123 56.5, 127 57 C 136 58, 136 72, 120 82 Z";

// Precomputed iris fibres (rounded so SSR == client float output)
const r2 = (n: number) => Math.round(n * 100) / 100;
const FIBRES = Array.from({ length: 56 }, (_, i) => {
  const a = (i / 56) * Math.PI * 2;
  const r1 = 15 + (i % 3);
  const rr = 33 + ((i * 7) % 5);
  return {
    x1: r2(120 + Math.cos(a) * r1), y1: r2(70 + Math.sin(a) * r1),
    x2: r2(120 + Math.cos(a) * rr), y2: r2(70 + Math.sin(a) * rr),
    o: 0.18 + ((i * 13) % 10) / 40,
  };
});

// Upper-lid lashes: points along the top curve, flicking outward
const LASHES = Array.from({ length: 11 }, (_, i) => {
  const t = 0.12 + (i / 10) * 0.76;
  // cubic bezier point for top curve
  const p = (a: number, b: number, c: number, d: number) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
  const x = p(12, 60, 180, 228);
  const y = p(70, 6, 6, 70);
  const lean = (t - 0.5) * 2; // -1 left … 1 right
  const len = 16 + (1 - Math.abs(lean)) * 8;
  return `M${r2(x)} ${r2(y + 2)} Q ${r2(x + lean * 6)} ${r2(y - len * 0.6)}, ${r2(x + lean * 16)} ${r2(y - len)}`;
});

function Eye({ id, love }: { id: string; love: boolean }) {
  return (
    <svg viewBox="0 -24 240 160" className="eye w-[42vw] overflow-visible md:w-[30vw]" aria-hidden>
      <defs>
        <radialGradient id={`sclera-${id}`} cx="50%" cy="55%" r="60%">
          <stop offset="0.55" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9dbff" />
        </radialGradient>
        <radialGradient id={`iris-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#1a0d06" />
          <stop offset="0.35" stopColor="#5a2e12" />
          <stop offset="0.7" stopColor="#9a5a26" />
          <stop offset="0.9" stopColor="#5c3014" />
          <stop offset="1" stopColor="#1c0c04" />
        </radialGradient>
        <linearGradient id={`lidshade-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1a5c" stopOpacity="0.45" />
          <stop offset="0.35" stopColor="#0a1a5c" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <path className="lid" d={ALMOND} />
        </clipPath>
      </defs>

      {/* crease */}
      <path className="crease" d="M28 46 C 78 -10, 162 -10, 212 46" fill="none" stroke="#040a2c" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />

      <g clipPath={`url(#clip-${id})`}>
        <rect x="0" y="0" width="240" height="140" fill={`url(#sclera-${id})`} />
        <g className="iris">
          <circle cx="120" cy="70" r="37" fill={`url(#iris-${id})`} />
          {FIBRES.map((f, i) => (
            <line key={i} x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} stroke="#ffcf96" strokeOpacity={f.o} strokeWidth="0.9" />
          ))}
          <circle cx="120" cy="70" r="37" fill="none" stroke="#120802" strokeWidth="3" />
          {/* subtle blue reflection of the sky */}
          <path d="M92 60 A 30 30 0 0 1 122 38" fill="none" stroke="#7cc4ff" strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
          {love ? (
            <path className="pupil" d={HEART_PUPIL} fill="#1f3cff" stroke="#7cc4ff" strokeWidth="1.2" />
          ) : (
            <circle className="pupil" cx="120" cy="70" r="14" fill="#050201" />
          )}
          <circle cx="133" cy="57" r="7" fill="#fff" opacity="0.95" />
          <circle cx="108" cy="83" r="2.8" fill="#fff" opacity="0.8" />
        </g>
        <rect x="0" y="0" width="240" height="140" fill={`url(#lidshade-${id})`} />
      </g>

      {/* lid line + lashes */}
      <g className="lashes">
        <path d="M12 70 C 60 6, 180 6, 228 70" fill="none" stroke="#040a2c" strokeWidth="4.5" strokeLinecap="round" />
        {LASHES.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#040a2c" strokeWidth="2.6" strokeLinecap="round" />
        ))}
      </g>
      <path d="M12 70 C 60 130, 180 130, 228 70" fill="none" stroke="#040a2c" strokeOpacity="0.5" strokeWidth="2" />
    </svg>
  );
}

export default function Eyes() {
  const root = useRef<HTMLElement>(null);
  const [love, setLove] = useState(false);
  const loveRef = useRef(false);
  const openRef = useRef(false); // eyes fully opened by scroll → allow blinking

  // Blink + pointer tracking
  useEffect(() => {
    const el = root.current!;
    const irises = gsap.utils.toArray<SVGGElement>(".iris", el);
    const movers = irises.map((g) => ({
      x: gsap.quickTo(g, "x", { duration: 0.6, ease: "power3.out" }),
      y: gsap.quickTo(g, "y", { duration: 0.6, ease: "power3.out" }),
    }));

    const eyes = gsap.utils.toArray<SVGSVGElement>(".eye", el);
    const look = (cx: number, cy: number) => {
      eyes.forEach((svg, i) => {
        const r = svg.getBoundingClientRect();
        const dx = cx - (r.left + r.width / 2);
        const dy = cy - (r.top + r.height * 0.55);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 400);
        movers[i]?.x((dx / d) * 28 * k);
        movers[i]?.y((dy / d) * 16 * k);
      });
    };

    // Only do work while the section is on screen
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(el);

    // Coalesce pointer events to one layout read per frame
    let raf = 0;
    let px = 0;
    let py = 0;
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!onScreen || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        look(px, py);
      });
    };
    const fine = window.matchMedia("(pointer: fine)").matches;
    let wander: number | undefined;
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    else
      wander = window.setInterval(() => {
        if (onScreen) look(Math.random() * window.innerWidth, Math.random() * window.innerHeight);
      }, 1800);

    // Natural blinking, sometimes a double blink
    let timer: number;
    const blink = () => {
      if (!openRef.current || !onScreen) {
        timer = window.setTimeout(blink, 800);
        return;
      }
      const lids = el.querySelectorAll(".lid, .lashes");
      const tl = gsap.timeline();
      const close = { scaleY: 0.04, svgOrigin: "120 70", duration: 0.09, ease: "power2.in" };
      const open = { scaleY: 1, svgOrigin: "120 70", duration: 0.16, ease: "power2.out" };
      tl.to(lids, close).to(lids, open);
      if (Math.random() < 0.25) tl.to(lids, close, "+=0.08").to(lids, open);
      timer = window.setTimeout(blink, 2200 + Math.random() * 3000);
    };
    timer = window.setTimeout(blink, 2500);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      io.disconnect();
      clearInterval(wander);
      clearTimeout(timer);
    };
  }, []);

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=260%",
          scrub: 1,
          pin: true, anticipatePin: 1,
          onUpdate: (self) => {
            openRef.current = self.progress > 0.3;
            const on = self.progress > 0.86;
            if (on !== loveRef.current) {
              loveRef.current = on;
              setLove(on);
            }
          },
        },
      });

      tl.from(".eyes-title span", { yPercent: 110, stagger: 0.05, duration: 0.4 })
        // eyes slowly open from closed
        .fromTo(".eye .lid, .eye .lashes", { scaleY: 0.04, svgOrigin: "120 70" }, { scaleY: 1, svgOrigin: "120 70", duration: 0.6, ease: "power2.out" }, 0.1)
        .from(".eye .crease", { opacity: 0, duration: 0.4 }, 0.3)
        .from(".eyes-wrap", { scale: 0.8, duration: 1.2, ease: "none" }, 0);

      eyesLines.forEach((_, i) => {
        tl.fromTo(`.eye-line-${i}`, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35 }, 0.7 + i * 0.45)
          .to(`.eye-line-${i}`, { opacity: i === eyesLines.length - 1 ? 1 : 0, y: -30, duration: 0.3 }, 0.7 + i * 0.45 + 0.4);
      });
      tl.fromTo(".eyes-final", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4 }, ">");
    },
    { scope: root },
  );

  // Hearts burst when she taps the eyes
  const burst = (e: React.PointerEvent) => {
    setLove(true);
    loveRef.current = true;
    for (let i = 0; i < 14; i++) {
      const h = document.createElement("span");
      h.textContent = "💙";
      Object.assign(h.style, { position: "fixed", left: `${e.clientX}px`, top: `${e.clientY}px`, zIndex: "70", pointerEvents: "none", fontSize: "22px" });
      document.body.appendChild(h);
      const a = Math.random() * Math.PI * 2;
      gsap.to(h, { x: Math.cos(a) * 160, y: Math.sin(a) * 160 - 60, opacity: 0, scale: 0.3, rotation: gsap.utils.random(-90, 90), duration: 1.2, ease: "power3.out", onComplete: () => h.remove() });
    }
  };

  return (
    <section
      ref={root}
      className="relative h-svh w-full overflow-hidden"
      style={{ background: "radial-gradient(60% 55% at 50% 45%, #cfe6ff 0%, #6fa8ff 30%, #1f3cff 55%, #040a2c 85%)" }}
    >
      {/* twinkles */}
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 30 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-1 w-1 animate-pulse rounded-full bg-white"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i % 7) * 0.4}s`, opacity: 0.6 }}
          />
        ))}
      </div>

      <h2 className="eyes-title absolute inset-x-0 top-[8vh] z-10 overflow-hidden text-center font-mega uppercase leading-none text-ink">
        {"Those eyes".split(" ").map((w) => (
          <span key={w} className="mx-[1vw] inline-block text-[16vw] md:text-[9vw]">
            {w}
          </span>
        ))}
      </h2>

      <div onPointerDown={burst} className="eyes-wrap absolute inset-x-0 top-[34vh] flex cursor-pointer justify-center gap-[6vw] md:top-[30vh]">
        <Eye id="l" love={love} />
        <Eye id="r" love={love} />
      </div>

      <div className="absolute inset-x-0 bottom-[10vh] grid place-items-center px-[4vw] text-center">
        {eyesLines.map((l, i) => (
          <p key={i} className={`eye-line-${i} col-start-1 row-start-1 font-funky text-[8vw] leading-tight text-white opacity-0 drop-shadow-[0_4px_24px_#040a2c] md:text-[4vw]`}>
            {l}
          </p>
        ))}
      </div>

      <p className="eyes-final absolute inset-x-0 bottom-[3.5vh] text-center text-sm font-medium text-ice/80 opacity-0 md:text-base">
        (tap them. go on. they&apos;re yours anyway 💙)
      </p>
    </section>
  );
}
