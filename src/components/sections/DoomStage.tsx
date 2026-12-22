"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import DoomBox from "./DoomBox";

// Drop the official photo at one of these paths and it replaces the drawing.
const CANDIDATES = ["/xbox/doombox.png", "/xbox/doombox.jpg", "/xbox/doombox.webp"];

/**
 * Shows the real DOOMBOX photo if it's in public/xbox/, with a scroll-driven
 * reveal (the frame opens from a slit, zooms in and tilts as she scrolls).
 * Falls back to the CSS drawing when no photo has been added.
 */
export default function DoomStage() {
  const [src, setSrc] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  // find the first photo that exists (async, so no flash of a broken image)
  useEffect(() => {
    let alive = true;
    const tryNext = (i: number) => {
      if (i >= CANDIDATES.length) return;
      const img = new Image();
      img.onload = () => alive && setSrc(CANDIDATES[i]);
      img.onerror = () => tryNext(i + 1);
      img.src = CANDIDATES[i];
    };
    tryNext(0);
    return () => {
      alive = false;
    };
  }, []);

  // reveal + scroll tilt for the real photo
  useEffect(() => {
    if (!src) return;
    const el = wrap.current!;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".db-real",
        { clipPath: "inset(48% 0% 48% 0% round 24px)", scale: 1.3, filter: "brightness(0.4) saturate(0.6)" },
        { clipPath: "inset(0% 0% 0% 0% round 24px)", scale: 1, filter: "brightness(1) saturate(1.1)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", end: "center 55%", scrub: 1 } },
      );
      gsap.fromTo(".db-tilt", { rotateY: -16, rotateX: 6 }, { rotateY: 12, rotateX: -4, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
      gsap.fromTo(".db-badge", { scale: 0, rotate: -40 }, { scale: 1, rotate: -8, duration: 0.9, ease: "elastic.out(1, 0.5)", scrollTrigger: { trigger: el, start: "center 70%" } });
      gsap.to(".db-aura", { opacity: 0.9, scale: 1.1, duration: 1.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, el);
    return () => ctx.revert();
  }, [src]);

  if (!src) return <DoomBox />;

  return (
    <div ref={wrap} className="relative grid place-items-center [perspective:1400px]">
      {/* Doom-green aura behind the photo */}
      <div className="db-aura pointer-events-none absolute inset-[-12%] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(50% 50% at 50% 50%, #3cff7a66, #1d6b3a33 55%, transparent 75%)" }} />
      <div className="db-tilt relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt="The DOOMBOX: Avengers: Doomsday Xbox Series X"
          decoding="async"
          className="db-real will-move block aspect-video w-[90vw] rounded-[24px] border-[5px] border-white/85 object-cover md:w-[46vw] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8),0_0_60px_-10px_#3cff7a]"
        />
        <span className="db-badge absolute -left-[6%] -top-[5%] rounded-full border-[3px] border-ink bg-[#3cff7a] px-4 py-1.5 font-judge text-xs text-ink shadow-[0_4px_0_#040a2c] md:text-sm">
          THE DOOMBOX · 1 OF 1
        </span>
      </div>
    </div>
  );
}
