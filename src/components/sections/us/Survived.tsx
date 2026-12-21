"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { survived } from "@/content/us";

// each "logo" gets its own wordmark treatment, like a wall of brand logos
const LOOKS = [
  "font-judge text-[5.5vw] md:text-[2.4vw]",
  "font-funky text-[5.5vw] md:text-[2.3vw]",
  "font-mega uppercase tracking-[0.12em] text-[5vw] md:text-[2.1vw]",
  "font-judge-c text-[7vw] md:text-[3vw] [-webkit-text-stroke:1.5px_#040a2c] text-transparent",
  "font-black italic underline decoration-4 underline-offset-4 text-[5vw] md:text-[2vw]",
  "font-extrabold lowercase tracking-tight text-[6vw] md:text-[2.4vw]",
];

/** matvoyce "Brands Mat's worked with" → things we survived, as a grid of wordmarks. */
export default function Survived() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.from(".sv-i", { y: 40, opacity: 0, rotate: (i) => (i % 2 ? 8 : -8), stagger: { each: 0.06, from: "random" }, duration: 0.8, ease: "back.out(2)", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="relative w-full bg-powder px-[4vw] py-[14vh] text-center text-ink">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] md:text-sm">{survived.kicker}</p>
      <ul className="mx-auto mt-[6vh] grid max-w-[1200px] grid-cols-3 items-center gap-x-[4vw] gap-y-[5vh] md:grid-cols-4">
        {survived.items.map((t, i) => (
          <li key={t} className={`sv-i transition-transform duration-300 hover:-rotate-6 hover:scale-110 ${LOOKS[i % LOOKS.length]}`} data-cursor="SURVIVED ✓">
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}
