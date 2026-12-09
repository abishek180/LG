"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { LOADED_EVENT, loadProgress, markLoaded, onLoadProgress } from "@/lib/loading";

const HEART = "M50 85 C 20 65, 2 45, 8 25 C 13 8, 35 3, 50 20 C 65 3, 87 8, 92 25 C 98 45, 80 65, 50 85 Z";
const PHRASES = [
  "Lighting the anniversary candles 🕯️",
  "Counting every day since 2018…",
  "Collecting butterflies…",
  "Polishing her eyes ✨",
  "Counting reasons (stopped at ∞)",
  "Charging the PS5 🎮",
  "Wrapping your anniversary gift 🎁",
  "Hiding the second controller 😏",
  "Wrapping up all my love…",
  "Almost ready, Chellakutty 💙",
];
const MIN_SHOW = 2600; // ms: let the animation breathe even on fast connections
const MAX_WAIT = 15000; // ms: never trap her if a device can't run WebGL

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const start = performance.now();
    const shown = { p: 0 };
    let finished = false;
    let exiting = false;

    // ── Tasks owned by the page itself ────────────────────────────
    document.fonts?.ready.then(() => markLoaded("fonts"));
    if (document.readyState === "complete") markLoaded("page");
    else window.addEventListener("load", () => markLoaded("page"), { once: true });

    // ── Rendering progress (DOM writes only, no React re-renders) ─
    const counter = q(".pl-count")[0] as HTMLElement;
    const outline = el.querySelector<SVGPathElement>(".pl-outline")!;
    const liquid = el.querySelector<SVGGElement>(".pl-liquid")!;
    const render = () => {
      const p = shown.p;
      counter.textContent = String(Math.round(p * 100));
      outline.style.strokeDashoffset = String(1 - Math.min(1, p * 1.15));
      gsap.set(liquid, { y: 92 - p * 100 });
    };
    render();

    // Ambient motion
    const wave = gsap.to(q(".pl-wave"), { x: -100, duration: 2.2, repeat: -1, ease: "none" });
    const floaters = q(".pl-float").map((f, i) =>
      gsap.fromTo(
        f,
        { y: "110vh", x: 0, opacity: 0 },
        { y: "-15vh", x: gsap.utils.random(-40, 40), opacity: 0.9, duration: gsap.utils.random(5, 9), delay: i * 0.6, repeat: -1, ease: "none" },
      ),
    );
    gsap.from(q(".pl-in"), { y: 30, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" });

    // Rotating status lines
    const status = q(".pl-status")[0] as HTMLElement;
    let phrase = 0;
    const phraseTimer = window.setInterval(() => {
      phrase = (phrase + 1) % PHRASES.length;
      gsap.to(status, {
        opacity: 0,
        y: -8,
        duration: 0.2,
        onComplete: () => {
          status.textContent = PHRASES[phrase];
          gsap.fromTo(status, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25 });
        },
      });
    }, 1300);

    // ── Exit: heart beats, then a heart-shaped hole opens the site ─
    const exit = () => {
      if (exiting) return;
      exiting = true;
      clearInterval(phraseTimer);
      status.textContent = "Ready 💙";
      const hole = q(".pl-hole"); // mask hole + glowing rim
      gsap
        .timeline({
          onComplete: () => {
            wave.kill();
            floaters.forEach((f) => f.kill());
            window.__loveLoaded = true;
            window.dispatchEvent(new Event(LOADED_EVENT));
            setGone(true);
          },
        })
        .to(q(".pl-heart"), { scale: 1.12, duration: 0.18, ease: "power2.out" })
        .to(q(".pl-heart"), { scale: 1, duration: 0.22, ease: "power2.in" })
        .to(q(".pl-heart"), { scale: 1.18, duration: 0.18, ease: "power2.out" })
        .to(q(".pl-heart"), { scale: 0.9, duration: 0.25, ease: "power2.in" })
        .to(q(".pl-content"), { opacity: 0, scale: 0.92, duration: 0.35, ease: "power2.in" }, "-=0.1")
        .fromTo(hole, { scale: 0.001, svgOrigin: "50 50" }, { scale: 32, svgOrigin: "50 50", duration: 1.25, ease: "expo.in" }, "-=0.15");
    };

    // Ease displayed progress toward the real progress; finish at 100% + min time
    const update = () => {
      const target = loadProgress();
      gsap.to(shown, {
        p: target,
        duration: 0.9,
        ease: "power2.out",
        overwrite: true,
        onUpdate: render,
        onComplete: () => {
          if (target >= 1 && !finished) {
            finished = true;
            const wait = Math.max(0, MIN_SHOW - (performance.now() - start));
            gsap.delayedCall(wait / 1000, exit);
          }
        },
      });
    };
    const off = onLoadProgress(update);
    update();

    // Safety net
    const failSafe = window.setTimeout(() => {
      gsap.to(shown, { p: 1, duration: 0.6, onUpdate: render, onComplete: exit });
    }, MAX_WAIT);

    return () => {
      off();
      clearInterval(phraseTimer);
      clearTimeout(failSafe);
      wave.kill();
      floaters.forEach((f) => f.kill());
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[95]" role="status" aria-live="polite" aria-label="Loading">
      {/* Background with a heart-shaped hole that grows on exit */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <radialGradient id="pl-bg" cx="50%" cy="45%" r="70%">
            <stop offset="0" stopColor="#0f2280" />
            <stop offset="0.55" stopColor="#081443" />
            <stop offset="1" stopColor="#040a2c" />
          </radialGradient>
          <mask id="pl-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <rect width="100" height="100" fill="white" />
            <g className="pl-hole" style={{ transform: "scale(0.001)", transformOrigin: "50px 50px" }}>
              <path d={HEART} transform="translate(0 5)" fill="black" />
            </g>
          </mask>
        </defs>
        <rect width="100" height="100" fill="url(#pl-bg)" mask="url(#pl-mask)" />
        {/* glowing rim that grows with the hole so the heart reveal reads clearly */}
        <g className="pl-hole" style={{ transform: "scale(0.001)", transformOrigin: "50px 50px" }}>
          <path
            d={HEART}
            transform="translate(0 5)"
            fill="none"
            stroke="#7cc4ff"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            style={{ filter: "drop-shadow(0 0 6px #3d8bff)" }}
          />
        </g>
      </svg>

      {/* Rising little hearts */}
      <div className="pl-content pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className="pl-float absolute bottom-0 text-lg opacity-0" style={{ left: `${8 + ((i * 37) % 86)}%`, fontSize: `${12 + (i % 4) * 6}px` }}>
            {i % 3 ? "💙" : "🩵"}
          </span>
        ))}

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center">
          {/* Liquid-filled heart */}
          <div className="pl-heart pl-in relative w-[46vw] max-w-[260px] md:w-[18vw]">
            <svg viewBox="0 0 100 90" className="w-full overflow-visible drop-shadow-[0_0_40px_rgba(61,139,255,0.55)]">
              <defs>
                <clipPath id="pl-clip">
                  <path d={HEART} />
                </clipPath>
                <linearGradient id="pl-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#7cc4ff" />
                  <stop offset="1" stopColor="#1f3cff" />
                </linearGradient>
              </defs>
              <path d={HEART} fill="rgba(255,255,255,0.06)" />
              <g clipPath="url(#pl-clip)">
                <g className="pl-liquid" style={{ transform: "translateY(92px)" }}>
                  <g className="pl-wave">
                    <path
                      d="M0 6 Q 12.5 0 25 6 T 50 6 T 75 6 T 100 6 T 125 6 T 150 6 T 175 6 T 200 6 V 120 H 0 Z"
                      fill="url(#pl-fill)"
                    />
                  </g>
                </g>
                {/* glossy highlight */}
                <ellipse cx="30" cy="28" rx="10" ry="6" fill="white" opacity="0.25" transform="rotate(-30 30 28)" />
              </g>
              <path
                className="pl-outline"
                d={HEART}
                fill="none"
                stroke="#dbeaff"
                strokeWidth="1.6"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
              />
            </svg>
          </div>

          {/* Counter */}
          <p className="pl-in font-mega leading-none text-powder">
            <span className="pl-count text-[22vw] md:text-[8vw]">0</span>
            <span className="text-[8vw] text-sky md:text-[3vw]">%</span>
          </p>

          <p className="pl-in pl-status min-h-[1.5em] font-funky text-xl text-ice md:text-2xl">{PHRASES[0]}</p>
          <p className="pl-in text-xs uppercase tracking-[0.4em] text-sky/70">Happy anniversary · Loading something made only for you</p>
        </div>
      </div>
    </div>
  );
}
