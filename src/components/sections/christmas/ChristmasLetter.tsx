"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { christmas } from "@/content/occasions";

const { letter } = christmas;

/** 💌 A "Dear Santa" letter. (The present now opens in the RingReveal section below.) */
export default function ChristmasLetter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(".cl-paper", { rotate: -8, y: 80, scale: 0.9 }, { rotate: -1.5, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".cl-paper", start: "top bottom", end: "top 30%", scrub: 1 } });
      gsap.from(".cl-line", { y: 24, opacity: 0, stagger: 0.18, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".cl-paper", start: "top 60%" } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-ink px-[4vw] pb-[12vh] pt-[8vh] text-ink">
      <div className="cl-paper relative mx-auto max-w-3xl rounded-[1.6rem] border-[5px] border-white bg-[#fff8e8] px-[7vw] py-[8vh] shadow-[14px_16px_0_#1f3cff] md:rounded-[2.2rem] md:px-[4.5vw]">
        <span className="sticker absolute -right-4 -top-6 h-16 w-16 rotate-12 bg-royal text-3xl md:-right-8 md:-top-8 md:h-24 md:w-24 md:text-5xl">🎅</span>
        <p className="cl-line font-funky text-[8vw] text-royal md:text-[3.2vw]">{letter.greeting}</p>
        {letter.paragraphs.map((p) => (
          <p key={p} className="cl-line mt-5 text-lg leading-relaxed md:text-xl">
            {p}
          </p>
        ))}
        <p className="cl-line mt-8 text-lg font-semibold md:text-xl">{letter.signoff}</p>
        <p className="cl-line mt-1 font-funky text-[7vw] text-royal md:text-[2.6vw]">{letter.signature}</p>
      </div>
    </section>
  );
}
