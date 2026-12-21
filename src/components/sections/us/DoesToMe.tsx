"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { doesToMe } from "@/content/us";

/** matvoyce "What he does": a stacked grey list; each line lights up as it crosses the middle. */
export default function DoesToMe() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".dm-line").forEach((line) => {
        const sticker = line.querySelector(".dm-s");
        const on = () => {
          gsap.to(line, { color: "#040a2c", duration: 0.3 });
          gsap.fromTo(sticker, { scale: 0, rotate: -80 }, { scale: 1, rotate: -8, duration: 0.6, ease: "back.out(2.4)" });
        };
        const off = () => {
          gsap.to(line, { color: "rgba(4,10,44,0.12)", duration: 0.3 });
          gsap.to(sticker, { scale: 0, duration: 0.25 });
        };
        gsap.set(sticker, { scale: 0 });
        gsap.timeline({ scrollTrigger: { trigger: line, start: "top 58%", end: "bottom 42%", onToggle: (s) => (s.isActive ? on() : off()) } });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="relative w-full bg-powder px-[4vw] py-[12vh] text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink md:text-sm">{doesToMe.kicker}</p>
      <ul className="mt-[4vh]">
        {doesToMe.lines.map((l) => (
          <li key={l.t} className="dm-line relative mx-auto w-fit font-judge-c text-[15vw] leading-[0.95] md:text-[9.5vw]" style={{ color: "rgba(4,10,44,0.12)" }}>
            {l.t}
            <span className="dm-s sticker absolute -right-[14vw] top-1/2 h-[12vw] w-[12vw] -translate-y-1/2 bg-gold text-[6vw] md:-right-[8vw] md:h-[6vw] md:w-[6vw] md:text-[3vw]">{l.s}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
