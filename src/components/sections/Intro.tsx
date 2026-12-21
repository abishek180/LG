"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { her } from "@/content/love";
import { whenRevealed } from "@/lib/loading";
import { navState } from "@/lib/transition";

const KEY = "love:gate-passed";
const noop = () => () => {};

/** The gate asks once per visit; coming back to Home from another page skips it. */
export default function Intro() {
  const passed = useSyncExternalStore(noop, () => sessionStorage.getItem(KEY) === "1", () => false);
  return passed ? <SkipGate /> : <Gate />;
}

function SkipGate() {
  useEffect(() => whenRevealed(() => window.dispatchEvent(new Event("love:enter"))), []);
  return null;
}

/** "Is this Anusree?" gate: locks scroll until she taps in. */
function Gate() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  // Lenis is created in a parent effect (runs after ours), so wait for it.
  useEffect(() => {
    let raf = 0;
    document.documentElement.dataset.gate = "on";
    const lock = () => (window.__lenis ? window.__lenis.stop() : (raf = requestAnimationFrame(lock)));
    lock();
    window.scrollTo(0, 0);
    return () => {
      cancelAnimationFrame(raf);
      if (document.documentElement.dataset.gate === "on") {
        delete document.documentElement.dataset.gate;
        if (!navState.busy) window.__lenis?.start();
      }
    };
  }, []);

  useGSAP(
    () => {
      gsap.to(".intro-heart", { scale: 1.18, duration: 0.42, repeat: -1, yoyo: true, ease: "power1.inOut", repeatDelay: 0.5 });
      // Entrance waits for the preloader's heart reveal
      const lines = gsap.from(".intro-line", { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", paused: true });
      return whenRevealed(() => lines.play());
    },
    { scope: root },
  );

  const enter = () => {
    const tl = gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem(KEY, "1");
        delete document.documentElement.dataset.gate;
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

  // Gold & blue confetti as the doors open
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
      <div className="intro-top pt-zig absolute inset-x-0 top-0 h-1/2 border-b-[5px] border-ink" />
      <div className="intro-bottom pt-zig absolute inset-x-0 bottom-0 h-1/2" />

      <div className="absolute inset-0 flex justify-center pt-[16vh] md:pt-[20vh]">
        <div className="intro-heart h-fit text-[64px] md:text-[96px]" aria-hidden>
          💙
        </div>
      </div>

      <div className="intro-content absolute inset-0 flex flex-col items-center justify-end px-[5vw] pb-[10vh] text-center">
        <div className="flex -rotate-1 flex-col items-center gap-6 rounded-[1.6rem] border-[5px] border-ink bg-white px-[6vw] py-[5vh] text-ink shadow-[12px_14px_0_#040a2c] md:px-[4vw]">
        <p className="intro-line -rotate-2 rounded-full border-2 border-ink bg-gold px-4 py-1 font-judge text-xs">🔐 Security check</p>
        <h1 className="intro-line font-judge text-[10vw] md:text-[5.6vw]" style={{ textShadow: "0.035em 0.035em 0 #7cc4ff, 0.07em 0.07em 0 #f5c56b" }}>
          Is this {her.name}?
        </h1>
        <p className="intro-line max-w-md text-base font-medium text-ink/70 md:text-lg">
          Only one girl in the whole world is allowed in. 🔐
        </p>
        <div className="intro-line flex flex-wrap justify-center gap-3">
          <button onClick={enter} className="rounded-full border-[3px] border-ink bg-white px-7 py-3.5 font-judge text-sm text-ink shadow-[0_5px_0_#040a2c] transition hover:-rotate-3 active:translate-y-[3px] active:shadow-[0_2px_0_#040a2c] md:text-base">
            Yes, it&apos;s me 💙
          </button>
          <button onClick={enter} className="rounded-full border-[3px] border-ink bg-gold px-7 py-3.5 font-judge text-sm text-ink shadow-[0_5px_0_#040a2c] transition hover:rotate-3 active:translate-y-[3px] active:shadow-[0_2px_0_#040a2c] md:text-base">
            Obviously 🙄
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
