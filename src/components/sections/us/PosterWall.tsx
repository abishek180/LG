"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { POSTERS } from "@/components/ui/FunkyPosters";
import EchoText from "@/components/mv/EchoText";

const TILES = [
  { e: "💙", bg: "#1f3cff" }, { e: "😘", bg: "#ff8fb8" }, { e: "🌙", bg: "#040a2c" }, { e: "✨", bg: "#f5c56b" },
  { e: "🫶", bg: "#7cc4ff" }, { e: "📞", bg: "#3d8bff" }, { e: "🍕", bg: "#ffe6ad" }, { e: "👀", bg: "#0a1a5c" },
  { e: "🌸", bg: "#ffc2d9" }, { e: "🎶", bg: "#a9b4ff" }, { e: "💌", bg: "#eef4ff" },
];
const WORDS = ["MINE", "US", "∞", "BUJJU", "12.12", "LOVE", "HMM", "2018"];
const COLS = 10;
const ROWS = 6;

/**
 * The full-screen card from the hero becomes one tile of a giant tilted wall
 * of 60 little love posters, which zooms out as she scrolls (matvoyce home).
 */
export default function PosterWall() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=140%", scrub: 1, pin: true, anticipatePin: 1 } })
        .fromTo(".pw-wall", { scale: 3.2, rotate: 0 }, { scale: 0.92, rotate: -6, ease: "power2.inOut", duration: 1 })
        .fromTo(".pw-tile", { opacity: (i) => (i === 25 ? 1 : 0.35) }, { opacity: 1, ease: "none", duration: 0.6 }, 0)
        .fromTo(".pw-say", { scale: 0, rotate: -20 }, { scale: 1, rotate: -4, ease: "back.out(2)", duration: 0.25 }, 0.78);
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="pw-wall will-move grid gap-[1vw]" style={{ gridTemplateColumns: `repeat(${COLS}, 14vw)` }}>
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const P = POSTERS[i % POSTERS.length];
            const t = TILES[i % TILES.length];
            const kind = i % 3;
            return (
              <div key={i} className="pw-tile aspect-[4/5] overflow-hidden rounded-[0.8vw] border-[0.3vw] border-ink" style={{ background: t.bg }}>
                {kind === 0 ? (
                  <P />
                ) : kind === 1 ? (
                  <div className="grid h-full place-items-center text-[6vw]">{t.e}</div>
                ) : (
                  <div className="grid h-full place-items-center font-judge text-[3.4vw]" style={{ color: t.bg === "#040a2c" || t.bg === "#0a1a5c" || t.bg === "#1f3cff" ? "#ffe6ad" : "#040a2c" }}>
                    {WORDS[i % WORDS.length]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="pw-say absolute inset-0 z-10 grid place-items-center px-[4vw]">
        <p className="rounded-[1.4rem] border-[5px] border-ink bg-white px-[4vw] py-[2vw] text-center font-judge text-[9vw] text-ink shadow-[10px_12px_0_#040a2c] md:text-[5vw]">
          <EchoText>Every little thing</EchoText>
        </p>
      </div>
    </section>
  );
}
