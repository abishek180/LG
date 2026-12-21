"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import SnowCanvas, { snowBurst } from "./SnowCanvas";
import { christmas } from "@/content/occasions";

const { night } = christmas;

// generic city silhouette (rects) + a lighthouse, drawn once
const BUILDINGS = [
  [0, 70, 6], [6, 52, 5], [11, 64, 7], [18, 40, 4], [22, 58, 6], [28, 72, 5], [33, 46, 8], [41, 62, 5], [46, 54, 6], [52, 68, 4],
  [56, 44, 7], [63, 60, 5], [68, 50, 6], [74, 66, 5], [79, 56, 7], [86, 70, 5], [91, 48, 9],
];

/** ❄️ "It never snows in Chennai… so I made it snow for you." */
export default function SnowNight() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".sn-in", { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 65%" } });
      gsap.fromTo(".sn-city", { yPercent: 30 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: 1 } });
      gsap.to(".sn-moon", { y: -12, duration: 3, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".sn-win", { opacity: 0.25, duration: 0.8, stagger: { each: 0.3, repeat: -1, yoyo: true, from: "random" } });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      onPointerDown={(e) => snowBurst(e.clientX, e.clientY)}
      className="relative h-svh w-full touch-pan-y select-none overflow-hidden bg-[linear-gradient(180deg,#040a2c_0%,#0a1a5c_55%,#1d3a9e_100%)] text-center text-powder"
    >
      <div className="sn-moon absolute right-[12%] top-[14%] h-[18vw] w-[18vw] rounded-full bg-[radial-gradient(circle_at_35%_35%,#fffdf2,#ffe6ad_60%,#f5c56b)] shadow-[0_0_80px_20px_rgba(255,230,173,0.35)] md:h-[8vw] md:w-[8vw]" />

      <div className="relative z-30 flex h-full flex-col items-center px-[5vw] pt-[18vh]">
        <p className="sn-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">{night.kicker}</p>
        <h2 className="sn-in mt-3 max-w-[16ch] font-funky text-[11vw] leading-[1.02] md:text-[5.6vw]">{night.title}</h2>
        <p className="sn-in mt-5 max-w-md rounded-full bg-ink/40 px-4 py-1 text-base text-ice/90 backdrop-blur-sm md:text-lg">{night.sub}</p>
      </div>

      <SnowCanvas density={1.3} className="z-20" />

      <svg className="sn-city absolute inset-x-0 bottom-0 z-10 h-[42%] w-full" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
        {BUILDINGS.map(([x, top, w], i) => (
          <g key={i}>
            <rect x={x} y={top - 40} width={w} height={80 - top} fill="#040a2c" />
            {Array.from({ length: Math.floor((80 - top) / 6) }).map((_, j) => (
              <rect key={j} className="sn-win" x={x + 1} y={top - 37 + j * 5} width={1.2} height={1.6} fill="#ffe6ad" opacity={(i + j) % 3 ? 0.85 : 0.15} />
            ))}
          </g>
        ))}
        {/* lighthouse */}
        <polygon points="96,10 98.6,10 99.4,40 95.2,40" fill="#081443" />
        <rect x="95.6" y="7" width="3.4" height="3" fill="#f5c56b" />
        {/* snow settling on the ground */}
        <rect x="0" y="37.5" width="100" height="2.5" fill="#eef4ff" opacity="0.9" />
      </svg>
    </section>
  );
}
