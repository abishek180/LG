"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import SliceText from "@/components/mv/SliceText";

/**
 * matvoyce project frame: cream page, numbered small print, a giant sliced
 * title, and the interactive experience inside a thick-bordered card that
 * swings into place.
 */
export default function UsFrame({ id, n, title, kicker, children }: { id: string; n: string; title: string; kicker: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.fromTo(
        ".uf-band .slice-band",
        { xPercent: (i) => [-40, 34, -22][i % 3], skewX: (i) => [-14, 10, -8][i % 3], opacity: 0 },
        { xPercent: 0, skewX: 0, opacity: 1, stagger: 0.07, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 75%" } },
      );
      gsap.fromTo(".uf-card", { scale: 0.88, rotate: -4, y: 80 }, { scale: 1, rotate: 0, y: 0, ease: "none", scrollTrigger: { trigger: ".uf-card", start: "top bottom", end: "top 35%", scrub: 1 } });
    },
    { scope: root },
  );

  return (
    <section id={id} ref={root} className="relative w-full bg-powder px-[3vw] pb-[8vh] pt-[12vh] text-ink">
      <div className="flex justify-between px-[1vw] text-[11px] font-semibold uppercase tracking-[0.2em] md:text-sm">
        <span>({n}) Our little things</span>
        <span className="text-right text-royal">{kicker}</span>
      </div>
      <h2 className="uf-band mt-[3vh] px-[1vw] font-judge text-[17vw] md:text-[11vw]">
        <SliceText>
          <EchoText>{title}</EchoText>
        </SliceText>
      </h2>
      <div className="uf-card mt-[4vh] overflow-hidden rounded-[1.6rem] border-[5px] border-ink shadow-[12px_14px_0_rgba(4,10,44,0.22)] md:rounded-[2.4rem]">{children}</div>
    </section>
  );
}
