"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { christmas } from "@/content/occasions";

const COLORS = [
  { box: "#1f3cff", lid: "#3d8bff", ribbon: "#f5c56b" },
  { box: "#f5c56b", lid: "#ffe6ad", ribbon: "#1f3cff" },
  { box: "#ff8fb8", lid: "#ffc2d9", ribbon: "#ffffff" },
  { box: "#7cc4ff", lid: "#dbeaff", ribbon: "#ff5c93" },
];
const TILT = [-4, 3, -2, 5, -5, 2, 4, -3, -1, 3, -4, 2];

/** 🎁 Twelve gifts to unwrap: lid pops, note flips out. */
export default function GiftWall() {
  const root = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState<boolean[]>(() => christmas.gifts.map(() => false));
  const count = opened.filter(Boolean).length;

  useGSAP(
    () => {
      gsap.from(".gw-card", { y: 80, scale: 0.6, rotate: (i) => TILT[i] * 4, opacity: 0, stagger: { each: 0.06, from: "random" }, duration: 0.9, ease: "back.out(1.7)", scrollTrigger: { trigger: ".gw-grid", start: "top 80%" } });
    },
    { scope: root },
  );

  const open = (i: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (opened[i]) return;
    const card = e.currentTarget;
    const next = opened.map((v, j) => v || j === i);
    navigator.vibrate?.(30);
    gsap
      .timeline({ onComplete: () => setOpened(next) })
      .to(card.querySelector(".gw-box"), { keyframes: { rotate: [-8, 8, -6, 6, 0] }, duration: 0.35, ease: "none" })
      .to(card.querySelector(".gw-lid"), { y: -90, rotate: 35, opacity: 0, duration: 0.5, ease: "power2.out" })
      .to(card.querySelector(".gw-box"), { scale: 0.4, opacity: 0, duration: 0.3, ease: "power2.in" }, "-=0.25");
    // confetti puff
    const r = card.getBoundingClientRect();
    for (let k = 0; k < 14; k++) {
      const s = document.createElement("span");
      s.textContent = ["✨", "💙", "💛", "🎀"][k % 4];
      Object.assign(s.style, { position: "fixed", left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, zIndex: "70", pointerEvents: "none", fontSize: "18px" });
      document.body.appendChild(s);
      const a = gsap.utils.random(0, Math.PI * 2);
      gsap.to(s, { x: Math.cos(a) * 110, y: Math.sin(a) * 110 - 40, opacity: 0, duration: 1.1, delay: 0.5, ease: "power3.out", onComplete: () => s.remove() });
    }
    if (next.every(Boolean)) gsap.fromTo(".gw-done", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1.8)", delay: 1 });
  };

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-ink px-[4vw] pb-[14vh] pt-[6vh] text-powder">
      <p className="text-center text-sm text-ice/70 md:text-base">Tap a present to unwrap it · <span className="font-judge text-gold">{count} / 12</span></p>
      <div className="gw-grid mx-auto mt-[5vh] grid max-w-[1400px] grid-cols-3 gap-[3vw] md:grid-cols-4 md:gap-[2vw]">
        {christmas.gifts.map((g, i) => {
          const c = COLORS[i % 4];
          return (
            <button
              key={g.title}
              onClick={(e) => open(i, e)}
              className="gw-card relative aspect-[4/5] touch-manipulation"
              style={{ rotate: `${TILT[i]}deg` }}
              aria-label={opened[i] ? g.title : `Unwrap gift ${i + 1}`}
            >
              {opened[i] ? (
                <div className="gw-note flex h-full w-full flex-col items-center justify-center gap-[0.4em] rounded-2xl border-4 border-white bg-powder p-[8%] text-center text-ink shadow-[0_8px_0_rgba(0,0,0,0.35)] md:rounded-3xl">
                  <span className="text-[8vw] leading-none md:text-[3.6vw]">{g.icon}</span>
                  <span className="font-judge text-[3.2vw] md:text-[1.35vw]">{g.title}</span>
                  <span className="text-[2.7vw] leading-snug text-ink/75 md:text-[0.95vw]">{g.note}</span>
                </div>
              ) : (
                <svg viewBox="0 0 100 125" className="h-full w-full overflow-visible drop-shadow-[0_10px_0_rgba(0,0,0,0.35)]">
                  <g className="gw-box" style={{ transformOrigin: "50px 80px" }}>
                    <rect x="10" y="46" width="80" height="74" rx="8" fill={c.box} stroke="#fff" strokeWidth="4" />
                    <rect x="44" y="46" width="12" height="74" fill={c.ribbon} />
                    <text x="50" y="96" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontStyle="italic">
                      {i + 1}
                    </text>
                  </g>
                  <g className="gw-lid" style={{ transformOrigin: "50px 40px" }}>
                    <rect x="4" y="30" width="92" height="20" rx="6" fill={c.lid} stroke="#fff" strokeWidth="4" />
                    <rect x="44" y="30" width="12" height="20" fill={c.ribbon} />
                    <path d="M50 30 C 32 6, 14 20, 36 28 Z M50 30 C 68 6, 86 20, 64 28 Z" fill={c.ribbon} stroke="#fff" strokeWidth="3" />
                  </g>
                </svg>
              )}
            </button>
          );
        })}
      </div>
      <p className="gw-done mx-auto mt-[7vh] max-w-2xl text-center font-funky text-[7vw] leading-tight text-champagne opacity-0 drop-shadow-[0_6px_30px_#1f3cff] md:text-[2.8vw]">{christmas.giftsDone}</p>
    </section>
  );
}
