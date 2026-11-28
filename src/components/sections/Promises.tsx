"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { promises } from "@/content/love";

/** "Life With Me" control centre: promises as glass toggles & sliders (clip 3). */
export default function Promises() {
  const root = useRef<HTMLElement>(null);
  const [happy, luxury, pamper, loyal] = promises;

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "+=200%", scrub: 1, pin: true, anticipatePin: 1 },
      });
      tl.from(".pr-head > *", { yPercent: 100, opacity: 0, stagger: 0.08, duration: 0.3 })
        .from(".tile", { y: 120, scale: 0.85, opacity: 0, rotate: (i) => (i % 2 ? 4 : -4), stagger: 0.08, duration: 0.4, ease: "back.out(1.4)" }, 0.15)
        .to(".knob", { x: () => (root.current!.querySelector<HTMLElement>(".track")!.offsetWidth - 64), duration: 0.3, ease: "power2.inOut" }, 0.8)
        .to(".track", { backgroundColor: "#1f3cff", duration: 0.3 }, 0.8)
        .fromTo(".fill", { scaleY: 0.08 }, { scaleY: 1, stagger: 0.12, duration: 0.6, ease: "power2.out" }, 0.9)
        .fromTo(".ring-arc", { strokeDashoffset: 302 }, { strokeDashoffset: 0, duration: 0.6 }, 1)
        .fromTo(".loyal-num", { innerText: 0 }, { innerText: 100, snap: { innerText: 1 }, duration: 0.6 }, 1)
        .from(".lock-note", { opacity: 0, y: 20, duration: 0.3 }, 1.5);

      // Gentle drift, only while the section is on screen
      const drift = gsap.to(".blob", { xPercent: 4, yPercent: -3, duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut", paused: true });
      ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? drift.play() : drift.pause()) });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-[linear-gradient(160deg,#0a1a5c,#1f3cff_55%,#7cc4ff)] text-white">
      {/* soft colour blobs: radial gradients on ONE GPU layer (no filter: blur) */}
      <div
        className="blob will-move pointer-events-none absolute -inset-[10%]"
        style={{
          background:
            "radial-gradient(30% 30% at 25% 40%, rgba(124,196,255,0.55), transparent 70%)," +
            "radial-gradient(28% 28% at 80% 80%, rgba(169,180,255,0.55), transparent 70%)," +
            "radial-gradient(20% 20% at 62% 15%, rgba(255,255,255,0.3), transparent 70%)",
        }}
      />

      <div className="relative flex h-full flex-col justify-start gap-[2.5vh] px-[4vw] pt-[9vh] pb-[3vh] md:justify-center md:gap-[3vh] md:py-[8vh]">
        <div className="pr-head flex flex-col justify-between gap-3 overflow-hidden md:flex-row md:items-end">
          <h2 className="font-mega text-[16vw] uppercase leading-[0.85] md:text-[8vw]">Life with me</h2>
          <p className="hidden text-base text-ice/85 md:block md:max-w-sm md:text-right md:text-lg">My promises to you, set to max. These settings can never be changed. 🔒</p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2 md:gap-5">
          {/* Happiness toggle */}
          <div className="tile glass col-span-2 flex flex-col justify-between gap-5 rounded-4xl p-5 md:p-7">
            <div className="flex items-center justify-between">
              <span className="text-sm uppercase tracking-[0.3em] text-ice/80">{happy.label}</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{happy.value}</span>
            </div>
            <div className="track relative h-16 w-full rounded-full bg-white/25 p-1">
              <div className="knob grid h-14 w-14 place-items-center rounded-full bg-white text-2xl shadow-lg">😊</div>
            </div>
            <p className="font-funky text-[5.5vw] leading-tight md:text-[2vw] [@media(max-height:700px)_and_(max-width:768px)]:hidden">{happy.detail}</p>
          </div>

          {/* Focus pill */}
          <div className="tile glass col-span-2 hidden items-center gap-4 rounded-4xl p-5 md:flex md:p-7">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white/90 text-3xl">🌙</div>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-ice/80">Focus</p>
              <p className="font-funky text-[6vw] leading-tight md:text-[2.4vw]">Only Anusree</p>
              <p className="text-sm text-ice/80">Everyone else is silenced. Forever.</p>
            </div>
          </div>

          {/* Sliders */}
          {[luxury, pamper].map((p) => (
            <div key={p.label} className="tile glass flex flex-col gap-4 rounded-4xl p-5 md:p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.25em] text-ice/80 md:text-sm">{p.label}</span>
                <span className="text-xs font-bold">{p.value}</span>
              </div>
              <div className="relative h-[11vh] w-full overflow-hidden rounded-[24px] md:h-[16vh] bg-white/20">
                <div className="fill absolute inset-0 origin-bottom bg-[linear-gradient(to_top,#ffffff,#dbeaff)]" />
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-3xl">{p.label === "Luxury Mode" ? "👑" : "🧸"}</span>
              </div>
              <p className="hidden text-sm leading-snug text-ice/90 md:block md:text-base">{p.detail}</p>
            </div>
          ))}

          {/* Loyalty ring */}
          <div className="tile glass col-span-2 flex items-center gap-5 rounded-4xl p-5 md:p-7">
            <svg viewBox="0 0 110 110" className="h-24 w-24 shrink-0 -rotate-90 md:h-32 md:w-32">
              <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
              <circle className="ring-arc" cx="55" cy="55" r="48" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeDasharray="302" />
            </svg>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-ice/80">{loyal.label}</p>
              <p className="font-mega text-6xl leading-none md:text-7xl">
                <span className="loyal-num">100</span>%
              </p>
              <p className="text-sm text-ice/90 md:text-base">{loyal.detail}</p>
            </div>
          </div>
        </div>

        <p className="lock-note text-center text-sm text-ice/80 [@media(max-height:700px)_and_(max-width:768px)]:hidden">🔒 Settings locked by your boyfriend. Contact: nobody. Request denied.</p>
      </div>
    </section>
  );
}
