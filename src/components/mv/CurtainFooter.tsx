"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import TransitionLink from "@/components/nav/TransitionLink";
import RollText from "@/components/nav/RollText";
import { pages } from "@/content/occasions";
import { footer } from "@/content/us";

// the logo keeps changing its "typeface", like matvoyce's MAKING TYPE MOVE
const STYLES: React.CSSProperties[] = [
  { fontFamily: "var(--font-archivo)", fontStyle: "italic", fontWeight: 900, fontVariationSettings: '"wdth" 125' },
  { fontFamily: "var(--font-archivo)", fontStyle: "italic", fontWeight: 900, fontVariationSettings: '"wdth" 62' },
  { fontFamily: "var(--font-shrikhand)", fontWeight: 400 },
  { fontFamily: "var(--font-anton)", fontWeight: 400, letterSpacing: "0.02em" },
  { fontFamily: "var(--font-urbanist)", fontWeight: 900, letterSpacing: "-0.04em" },
  { fontFamily: "var(--font-archivo)", fontStyle: "normal", fontWeight: 300, fontVariationSettings: '"wdth" 125' },
];

/**
 * The page lifts like a curtain to reveal this fixed footer underneath.
 * Put it last on a page whose content sits in a `relative z-10` wrapper.
 */
export default function CurtainFooter() {
  const spacer = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLElement>(null);
  const [style, setStyle] = useState(0);

  useEffect(() => {
    const f = foot.current!;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      f.style.visibility = e.isIntersecting ? "visible" : "hidden";
      clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setStyle((s) => (s + 1) % STYLES.length), 420);
    });
    io.observe(spacer.current!);
    const smile = gsap.to(f.querySelector(".cf-smile"), { x: "38vw", rotate: 360, duration: 3.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
    return () => {
      io.disconnect();
      clearInterval(timer);
      smile.kill();
    };
  }, []);

  return (
    <>
      <div ref={spacer} className="pointer-events-none relative h-svh" aria-hidden />
      <footer ref={foot} className="fixed inset-x-0 bottom-0 z-0 flex h-svh flex-col justify-between bg-sky px-[4vw] pb-5 pt-24 text-ink" style={{ visibility: "hidden" }}>
        <div className="flex justify-between gap-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] md:text-xs">Explore</p>
            <ul className="mt-2 space-y-1">
              {pages.map((p) => (
                <li key={p.href}>
                  <TransitionLink href={p.href} className="roll-host block font-judge text-[6vw] md:text-[2.4vw]">
                    <RollText text={p.label.toUpperCase()} alt="#1f3cff" />
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden text-right md:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] md:text-xs">Our places</p>
            <ul className="mt-2 space-y-1 font-judge text-[6vw] md:text-[2.4vw]">
              {footer.places.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mx-auto text-center">
          <p className="font-funky text-[6vw] md:text-[2.4vw]">{footer.logoTop}</p>
          <p
            className="whitespace-nowrap text-[22vw] uppercase leading-[0.9] text-transparent md:text-[13vw]"
            style={{ ...STYLES[style], backgroundImage: "linear-gradient(180deg,#ffe6ad 0%,#f5c56b 45%,#1f3cff 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextStroke: "3px #040a2c" }}
          >
            {footer.logo}
          </p>
          <span className="cf-smile sticker absolute -left-[4vw] bottom-[18%] h-[9vw] w-[9vw] bg-gold text-[5vw] md:h-[4vw] md:w-[4vw] md:text-[2.2vw]">😊</span>
          <span className="absolute -bottom-[1vw] right-0 rotate-[-6deg] overflow-hidden whitespace-nowrap rounded-full border-2 border-ink bg-white px-3 py-1 font-judge text-[2.6vw] md:text-[1vw]">
            {footer.badge}
            {footer.badge}
          </span>
        </div>

        <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] md:text-xs">
          <span>Made with 💙 for Anusree</span>
          <span className="hidden md:inline">Designed by her baby</span>
          <span>© Us · 2018 → forever</span>
        </div>
      </footer>
    </>
  );
}
