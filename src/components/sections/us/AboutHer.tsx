"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import SliceText from "@/components/mv/SliceText";
import { aboutHer } from "@/content/us";

/**
 * matvoyce ABOUT: giant blue sliced title, then a paragraph whose grey words
 * darken as she scrolls, with bold italic highlights and inline stickers.
 */
export default function AboutHer() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.fromTo(
        ".ah-title .slice-band",
        { xPercent: (i) => [-40, 34, -22][i % 3], skewX: (i) => [-14, 10, -8][i % 3], opacity: 0 },
        { xPercent: 0, skewX: 0, opacity: 1, stagger: 0.07, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } },
      );
      gsap.fromTo(".ah-w", { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".ah-text", start: "top 80%", end: "bottom 45%", scrub: 1 } });
      gsap.utils.toArray<HTMLElement>(".ah-s").forEach((s, i) => {
        gsap.fromTo(s, { scale: 0, rotate: -90 }, { scale: 1, rotate: [-10, 8, -6, 12][i % 4], duration: 0.8, ease: "elastic.out(1, 0.5)", scrollTrigger: { trigger: s, start: "top 75%" } });
        gsap.to(s, { rotate: "+=14", duration: 0.9 + (i % 3) * 0.3, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative w-full bg-powder px-[5vw] pb-[14vh] pt-[14vh] text-center text-ink">
      <h2 className="ah-title font-judge text-[26vw] text-azure md:text-[17vw]">
        <SliceText>About her</SliceText>
      </h2>
      <div className="ah-text mx-auto mt-[6vh] max-w-[1100px] space-y-[4vh]">
        {aboutHer.map((para, pi) => (
          <p key={pi} className="text-[7vw] font-semibold leading-[1.15] md:text-[3.2vw]">
            {para.map((bit, i) =>
              typeof bit === "string" ? (
                bit.split(" ").map((w, j) => (
                  <span key={`${i}-${j}`} className="ah-w">
                    {w}{" "}
                  </span>
                ))
              ) : (
                <span key={i} className="ah-w md:whitespace-nowrap">
                  <span className="font-judge text-[0.95em]">{bit.b}</span>
                  {bit.s && <span className="ah-s sticker mx-[0.15em] h-[1.2em] w-[1.2em] bg-gold align-middle text-[0.62em]">{bit.s}</span>}{" "}
                </span>
              ),
            )}
          </p>
        ))}
      </div>
    </section>
  );
}
