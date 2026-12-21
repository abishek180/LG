"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { POSTERS } from "@/components/ui/FunkyPosters";
import { since } from "@/content/us";

const COPIES = ["#3d8bff", "#040a2c", "#f5c56b", "#3d8bff"];

/** matvoyce "90S KID!": giant letters that keep rolling (colour flips) beside a tilted card. */
export default function SinceBig() {
  const root = useRef<HTMLElement>(null);
  const Poster = POSTERS[2];
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".sb-col").forEach((c, i) => {
        gsap.fromTo(c, { yPercent: 0 }, { yPercent: -75, duration: 1.1, ease: "expo.inOut", repeat: -1, repeatDelay: 1.8, delay: i * 0.07 });
      });
      gsap.fromTo(".sb-card", { y: 120, rotate: 10 }, { y: -80, rotate: -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } });
      gsap.fromTo(".sb-line", { xPercent: (i) => (i ? 25 : -25) }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: 1 } });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="relative w-full overflow-hidden bg-powder px-[4vw] py-[10vh] text-ink">
      <div className="grid items-center gap-[4vh] md:grid-cols-[1.4fr_1fr] md:gap-[3vw]">
        <div>
          {since.lines.map((line) => (
            <div key={line} className="sb-line flex font-judge text-[24vw] md:text-[15vw]">
              {[...line].map((ch, i) => (
                <span key={i} className="inline-block h-[0.9em] overflow-hidden leading-[0.9]">
                  <span className="sb-col block">
                    {COPIES.map((col, k) => (
                      <span key={k} className="block h-[0.9em] leading-[0.9]" style={{ color: col }}>
                        {ch}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="sb-card mx-auto aspect-[4/5] w-[70vw] overflow-hidden rounded-2xl border-[5px] border-ink shadow-[12px_14px_0_rgba(4,10,44,0.22)] md:w-full">
          <Poster />
        </div>
      </div>
      <p className="mt-[5vh] text-center text-sm font-semibold uppercase tracking-[0.2em] md:text-base">{since.caption}</p>
    </section>
  );
}
