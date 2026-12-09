"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { her } from "@/content/love";
import { LOADED_EVENT } from "@/lib/loading";

/** "Is this Anusree?" gate: locks scroll until she taps in. */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  // Lenis is created in a parent effect (runs after ours), so wait for it.
  useEffect(() => {
    let raf = 0;
    const lock = () => (window.__lenis ? window.__lenis.stop() : (raf = requestAnimationFrame(lock)));
    lock();
    window.scrollTo(0, 0);
    return () => cancelAnimationFrame(raf);
  }, []);

  useGSAP(
    () => {
      gsap.to(".intro-heart", { scale: 1.18, duration: 0.42, repeat: -1, yoyo: true, ease: "power1.inOut", repeatDelay: 0.5 });
      // Entrance waits for the preloader's heart reveal
      const lines = gsap.from(".intro-line", { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", paused: true });
      const play = () => lines.play();
      if (window.__loveLoaded) play();
      else window.addEventListener(LOADED_EVENT, play, { once: true });
      return () => window.removeEventListener(LOADED_EVENT, play);
    },
    { scope: root },
  );

  const enter = () => {
    const tl = gsap.timeline({
      onComplete: () => {
        window.__lenis?.start();
        setGone(true);
      },
    });
    tl.to(".intro-content", { scale: 0.9, opacity: 0, duration: 0.5, ease: "power2.in" }, 0)
      .to(".intro-heart", { scale: 14, duration: 1.1, ease: "power3.in" }, 0.1)
      .to(".intro-top", { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 0.7)
      .to(".intro-bottom", { yPercent: 100, duration: 0.9, ease: "expo.inOut" }, 0.7)
      .to(".intro-heart", { opacity: 0, duration: 0.35 }, 0.65)
      .add(() => window.dispatchEvent(new Event("love:enter")), 0.75)
      .add(confetti, 0.8);
  };

  // Anniversary: gold & blue confetti as the doors open
  const confetti = () => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const n = W < 768 ? 45 : 90;
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span");
      const gold = i % 3 !== 0;
      Object.assign(c.style, {
        position: "fixed",
        left: `${W / 2}px`,
        top: `${H / 2}px`,
        width: `${6 + Math.random() * 6}px`,
        height: `${10 + Math.random() * 10}px`,
        borderRadius: "2px",
        background: gold ? ["#ffe6ad", "#f5c56b", "#fff6dc"][i % 3] : ["#7cc4ff", "#1f3cff"][i % 2],
        zIndex: "85",
        pointerEvents: "none",
      });
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2;
      const d = 200 + Math.random() * Math.max(W, H) * 0.5;
      gsap
        .timeline({ onComplete: () => c.remove() })
        .to(c, { x: Math.cos(a) * d, y: Math.sin(a) * d - 120, rotation: gsap.utils.random(-540, 540), duration: 1, ease: "power3.out" })
        .to(c, { y: `+=${H * 0.6}`, opacity: 0, rotation: "+=180", duration: 1.8, ease: "power1.in" });
    }
  };

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[80] overflow-hidden">
      <div className="intro-top absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div className="intro-bottom absolute inset-x-0 bottom-0 h-1/2 bg-ink" />

      <div className="absolute inset-0 flex justify-center pt-[16vh] md:pt-[20vh]">
        <div className="intro-heart h-fit text-[64px] md:text-[96px]" aria-hidden>
          💙
        </div>
      </div>

      <div className="intro-content absolute inset-0 flex flex-col items-center justify-end gap-8 px-[6vw] pb-[12vh] text-center">
        <p className="intro-line text-xs uppercase tracking-[0.4em] text-gold">💍 Anniversary edition · Security check</p>
        <h1 className="intro-line font-funky text-[11vw] leading-[0.95] text-powder md:text-[6vw]">
          Is this {her.name}?
        </h1>
        <p className="intro-line max-w-md text-base text-ice/70 md:text-lg">
          Today is a very special day. Only one girl in the whole world is allowed in. 🔐
        </p>
        <div className="intro-line flex flex-wrap justify-center gap-3">
          <button onClick={enter} className="glass rounded-full px-7 py-3.5 text-base font-semibold text-white transition hover:scale-105 md:text-lg">
            Yes, it&apos;s me 💙
          </button>
          <button onClick={enter} className="rounded-full bg-royal px-7 py-3.5 text-base font-semibold text-white shadow-[0_10px_40px_-10px_#1f3cff] transition hover:scale-105 md:text-lg">
            Obviously 🙄
          </button>
        </div>
      </div>
    </div>
  );
}
