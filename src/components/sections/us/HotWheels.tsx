"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import { hotWheels, photos } from "@/content/us";

const CHECKER = "repeating-conic-gradient(#040a2c 0% 25%, #eef4ff 0% 50%) 0 0 / 28px 28px";

/** 🏁 Pit stop: her Hot Wheels F1 gift races in on scroll with speed lines and a checkered flag. */
export default function HotWheels() {
  const root = useRef<HTMLElement>(null);
  const pic = photos.find((p) => p.src.includes("hotwheels"))!;

  useGSAP(
    () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", end: "center 45%", scrub: 1 } });
      tl.fromTo(".hw-box", { x: () => -window.innerWidth, rotate: -18, skewX: -18 }, { x: 0, rotate: -4, skewX: 0, ease: "power3.out" })
        .fromTo(".hw-speed", { scaleX: 0, opacity: 1 }, { scaleX: 1, opacity: 0, stagger: 0.05, ease: "none" }, 0)
        .fromTo(".hw-title", { xPercent: 30, opacity: 0 }, { xPercent: 0, opacity: 1, ease: "power2.out" }, 0.2);
      gsap.from(".hw-line", { y: 30, opacity: 0, stagger: 0.15, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".hw-lines", start: "top 80%" } });
      gsap.to(".hw-flag", { backgroundPositionX: "56px", duration: 0.8, repeat: -1, ease: "none" });
      gsap.to(".hw-box", { y: -8, duration: 0.18, repeat: -1, yoyo: true, ease: "sine.inOut" });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-powder text-ink">
      <div className="hw-flag h-[28px] w-full border-y-[3px] border-ink" style={{ background: CHECKER }} />
      <div className="grid items-center gap-[6vh] px-[5vw] py-[12vh] md:grid-cols-[1fr_1.1fr] md:gap-[4vw]">
        <div className="relative mx-auto w-[66vw] md:w-[26vw]">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className="hw-speed absolute right-full h-[4px] w-[40vw] origin-right rounded-full bg-royal" style={{ top: `${15 + i * 17}%` }} />
          ))}
          <div className="hw-box will-move overflow-hidden rounded-[1.2rem] border-[5px] border-ink bg-white shadow-[12px_14px_0_rgba(4,10,44,0.22)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img loading="lazy" decoding="async" src={pic.src} alt="The Hot Wheels F1 five-pack she gifted me" className="aspect-[9/14] w-full object-cover" style={{ objectPosition: pic.pos }} />
          </div>
          <span className="sticker absolute -right-[8%] -top-[5%] h-[18vw] w-[18vw] rotate-12 bg-gold text-[9vw] md:h-[6vw] md:w-[6vw] md:text-[3vw]">🏎️</span>
        </div>
        <div>
          <p className="inline-block -rotate-2 rounded-full border-2 border-ink bg-gold px-4 py-1 font-judge text-xs shadow-[0_3px_0_#040a2c] md:text-sm">{hotWheels.kicker} 🏁</p>
          <h2 className="hw-title mt-4 font-judge text-[15vw] md:text-[7.5vw]">
            <span className="block">
              <EchoText>{hotWheels.title[0]}</EchoText>
            </span>
            <span className="block text-royal">
              <EchoText>{hotWheels.title[1]}</EchoText>
            </span>
          </h2>
          <div className="hw-lines mt-6 space-y-3">
            {hotWheels.lines.map((l) => (
              <p key={l} className="hw-line font-funky text-[6vw] leading-tight md:text-[2vw]">
                {l}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="hw-flag h-[28px] w-full border-y-[3px] border-ink" style={{ background: CHECKER }} />
    </section>
  );
}
