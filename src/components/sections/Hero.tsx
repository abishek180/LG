"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { heartState } from "@/components/three/GlassHeart";
import { whenRevealed } from "@/lib/loading";
import { her } from "@/content/love";
import Butterfly from "./home/Butterfly";

const GlassHeart = dynamic(() => import("@/components/three/GlassHeart"), { ssr: false });

/** Giant condensed name behind a 3D glass heart (clip 4 + image 1). */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  // Pointer tilts the heart
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      heartState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      heartState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useGSAP(
    () => {
      // Load-in: plays when she passes the intro gate
      // Intro animates the INNER span; scroll animates the OUTER span, so the two never fight.
      const intro = gsap
        .timeline({
          paused: true,
          // after the reveal, stop clipping so scattered letters aren't cut off
          onComplete: () => gsap.set(".hero-clip", { overflow: "visible" }),
        })
        .fromTo(".hero-letter-in", { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 1.4, ease: "expo.out" })
        .from(".hero-pill", { y: 20, opacity: 0, stagger: 0.08, duration: 0.8, ease: "back.out(2)" }, 0.4);
      const play = () => intro.play();
      window.addEventListener("love:enter", play);
      // Gate skipped (coming back to Home this visit): play as soon as the page is on screen
      const offReveal = document.querySelector(".intro-content") ? () => {} : whenRevealed(play);

      // Scroll: letters scatter, heart spins & grows, then everything dissolves
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=160%",
          scrub: 1,
          pin: true, anticipatePin: 1,
          onUpdate: (self) => (heartState.progress = self.progress),
        },
      });
      tl.fromTo(
        ".hero-letter",
        { yPercent: 0, rotate: 0, opacity: 1 },
        {
          yPercent: (i) => (i % 2 ? -60 : 60),
          rotate: (i) => (i - 3) * 6,
          opacity: 0.15,
          stagger: { each: 0.03, from: "center" },
          ease: "none",
        },
      )
        .to(".hero-pills, .hero-foot", { y: -40, opacity: 0, ease: "none" }, 0)
        .fromTo(".hero-whisper", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, ease: "power2.out" }, 0.45)
        .to(".hero-canvas", { opacity: 0, ease: "none", duration: 0.25 }, 0.8);

      return () => {
        window.removeEventListener("love:enter", play);
        offReveal();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder text-ink">
      {/* Pills (nicknames) */}
      <div className="hero-pills absolute inset-x-0 top-[13vh] z-20 flex flex-wrap justify-center gap-2 px-[4vw]">
        {her.nicknames.map((n) => (
          <span key={n} className="hero-pill rounded-full border-2 border-ink bg-white px-4 py-1.5 font-judge text-[11px] shadow-[0_3px_0_#040a2c] odd:-rotate-3 even:rotate-2 md:text-sm">
            {n}
          </span>
        ))}
      </div>

      {/* Mega name */}
      <h1 aria-label={her.name} className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden font-mega uppercase leading-[0.8]">
        {her.name.split("").map((ch, i) => (
          <span key={i} className="hero-clip inline-block overflow-hidden">
            <span className="hero-letter inline-block">
              <span className="hero-letter-in inline-block text-[min(30vw,62vh)] tracking-[-0.02em] text-ink">{ch}</span>
            </span>
          </span>
        ))}
      </h1>

      {/* 3D heart */}
      <div className="hero-canvas absolute inset-0 z-10">
        {/* inner wrapper so the butterfly burst can fade it without fighting the scroll fade */}
        <div className="hero-heart-inner h-full w-full">
          <GlassHeart />
        </div>
      </div>

      {/* blue butterfly with a star & heart tail; bursts the heart on scroll */}
      <Butterfly />

      <p className="hero-whisper pointer-events-none absolute inset-x-0 top-[18vh] z-20 text-center font-funky text-[8vw] text-royal opacity-0 md:text-[4.5vw]">
        hi, my love 💙
      </p>

      {/* Footer line */}
      <div className="hero-foot absolute inset-x-0 bottom-[6vh] z-20 flex flex-col items-center gap-4 px-[4vw] text-center">
        <p className="text-base font-medium md:text-xl">
          My special way of saying <span className="underline decoration-royal decoration-2 underline-offset-4">I love you</span>, one scroll at a time
        </p>
        <span className="-rotate-2 rounded-full border-[3px] border-ink bg-gold px-6 py-3 font-judge text-sm text-ink shadow-[0_5px_0_#040a2c]">Scroll slowly, Chellakutty ↓</span>
      </div>
    </section>
  );
}
