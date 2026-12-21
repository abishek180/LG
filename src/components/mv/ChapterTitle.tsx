"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "./EchoText";
import StickerPop from "./StickerPop";
import ImageTrail from "./ImageTrail";

const STICKER_SPOTS = [
  { className: "left-[3%] top-[52%]", bg: "bg-royal", rotate: -12 },
  { className: "right-[6%] top-[30%]", bg: "bg-gold", rotate: 10 },
  { className: "bottom-[6%] left-[38%]", bg: "bg-sky", rotate: -6 },
];

/**
 * A tilted poster card that swings into place between chapters, with giant
 * echo words sliding against each other as she scrolls past.
 */
export default function ChapterTitle({ n, label, lines, stickers = [], caption, light = false, id }: { n: string; label: string; lines: string[]; stickers?: string[]; caption?: string; light?: boolean; id?: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        ".ct-card",
        { scale: 0.86, rotate: -6, y: 60 },
        { scale: 1, rotate: -1.2, y: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 25%", scrub: 1 } },
      );
      gsap.utils.toArray<HTMLElement>(".ct-line").forEach((line, i) => {
        const dir = i % 2 ? -1 : 1;
        gsap.fromTo(line, { xPercent: 18 * dir }, { xPercent: -10 * dir, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id={id} className={`relative w-full overflow-hidden px-[3vw] py-[7vh] md:py-[9vh] ${light ? "bg-powder" : "bg-ink"}`}>
      <div className={`ct-card relative overflow-hidden rounded-[1.6rem] px-[4vw] py-[9vh] text-ink md:rounded-[2.6rem] md:py-[12vh] ${light ? "border-[5px] border-ink bg-white shadow-[12px_14px_0_rgba(4,10,44,0.18)]" : "bg-powder shadow-[0_30px_80px_-30px_rgba(31,60,255,0.6)]"}`}>
        <div className="relative z-10 flex justify-between text-[11px] font-semibold uppercase tracking-[0.2em] md:text-sm">
          <span>({n}) {label}</span>
          <span className="text-royal">{caption ?? "↓ Keep scrolling"}</span>
        </div>
        <div className="relative z-10 mt-[4vh]">
          {lines.map((l, i) => {
            const long = l.length > 6;
            return (
              <div key={l} className={`ct-line will-move whitespace-nowrap ${i % 2 ? "text-right" : ""}`}>
                <EchoText className={long ? "font-judge-c text-[19vw] md:text-[18vw]" : "font-judge text-[14.5vw] md:text-[15vw]"}>{l}</EchoText>
              </div>
            );
          })}
        </div>
        {stickers.map((s, i) => (
          <StickerPop key={s} className={STICKER_SPOTS[i % 3].className} bg={STICKER_SPOTS[i % 3].bg} rotate={STICKER_SPOTS[i % 3].rotate} delay={i * 0.12}>
            {s}
          </StickerPop>
        ))}
        <ImageTrail />
      </div>
    </section>
  );
}
