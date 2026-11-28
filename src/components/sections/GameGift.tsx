"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { consoleState } from "@/components/three/ConsoleScene";
import { gift } from "@/content/love";

const ConsoleScene = dynamic(() => import("@/components/three/ConsoleScene"), { ssr: false });

/** PS5 + GTA 6 thank-you, then the long-distance "I miss you". */
export default function GameGift() {
  const root = useRef<HTMLElement>(null);
  const [mount3D, setMount3D] = useState(false);

  // Load the 3D bundle only when she's getting close
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMount3D(true);
          io.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(root.current!);

    const onMove = (e: PointerEvent) => (consoleState.pointerX = (e.clientX / window.innerWidth) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=380%",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => (consoleState.progress = Math.min(1, self.progress / 0.62)),
        },
      });

      tl.fromTo(".gg-marq", { xPercent: 0 }, { xPercent: -50, duration: 1 }, 0)
        .fromTo(".gg-toast", { yPercent: -160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.05, ease: "back.out(2)" }, 0.04)
        .to(".gg-toast", { yPercent: -160, opacity: 0, duration: 0.04 }, 0.5);

      // Thank-you lines, one after another
      gift.thanks.forEach((_, i) => {
        const at = 0.1 + i * 0.11;
        tl.fromTo(`.gg-t${i}`, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, at);
        tl.to(`.gg-t${i}`, { opacity: 0, y: -30, duration: 0.03 }, i === gift.thanks.length - 1 ? 0.6 : at + 0.09);
      });

      // Night falls: long-distance chapter
      tl.to(".gg-night", { opacity: 1, duration: 0.08 }, 0.6)
        .to(".gg-canvas", { opacity: 0.25, scale: 0.9, duration: 0.08 }, 0.6)
        .fromTo(".gg-card", { opacity: 0, y: 60, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.05, ease: "back.out(1.6)" }, 0.66)
        .fromTo(".gg-miss-bar", { scaleX: 0 }, { scaleX: 1, duration: 0.08 }, 0.7);

      gift.distance.forEach((_, i) => {
        const at = 0.7 + i * 0.1;
        tl.fromTo(`.gg-d${i}`, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, at);
        tl.to(`.gg-d${i}`, { opacity: 0, y: -20, duration: 0.03 }, at + 0.085);
      });
      tl.fromTo(".gg-outro", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.04, ease: "back.out(2)" }, 0.88)
        // the sarcastic twist lands a beat later
        .fromTo(".gg-joke", { opacity: 0, y: 16, rotate: -2 }, { opacity: 1, y: 0, rotate: 0, duration: 0.04, ease: "back.out(2.5)" }, 0.94)
        .to({}, { duration: 0.04 });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-[radial-gradient(80%_60%_at_50%_70%,#1f3cff_0%,#0a1a5c_45%,#040a2c_80%)]">
      {/* floor glow */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-[radial-gradient(50%_60%_at_50%_100%,rgba(124,196,255,0.45),transparent_70%)]" />

      {/* mega marquee */}
      <div className="pointer-events-none absolute inset-0 flex items-center">
        <div className="gg-marq will-move whitespace-nowrap font-mega text-[26vw] uppercase leading-none text-outline text-royal/35">
          Player 2 ✦ Level unlocked ✦ Player 2 ✦ Level unlocked ✦
        </div>
      </div>

      {/* 3D console + game */}
      <div className="gg-canvas absolute inset-0 z-10">{mount3D && <ConsoleScene />}</div>

      {/* night overlay for the long-distance part */}
      <div className="gg-night pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(70%_60%_at_50%_40%,rgba(10,26,92,0.6),#040a2c_80%)] opacity-0">
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-[2px] w-[2px] animate-pulse rounded-full bg-white"
            style={{ left: `${(i * 41) % 100}%`, top: `${(i * 67) % 70}%`, animationDelay: `${(i % 5) * 0.5}s` }}
          />
        ))}
      </div>

      {/* trophy toast */}
      <div className="gg-toast glass absolute left-1/2 top-[11vh] z-30 flex -translate-x-1/2 items-center gap-3 rounded-full py-2 pl-2 pr-5 text-white opacity-0">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-[linear-gradient(135deg,#ffd36b,#ff9a3d)] text-xl">🏆</span>
        <div className="leading-tight">
          <p className="text-[10px] uppercase tracking-[0.25em] text-sky">Achievement unlocked</p>
          <p className="text-sm font-bold md:text-base">{gift.achievement}</p>
        </div>
      </div>

      {/* long-distance status card */}
      <div className="gg-card glass absolute left-1/2 top-[20vh] z-30 w-[86vw] -translate-x-1/2 rounded-[28px] p-5 text-white opacity-0 md:top-[18vh] md:w-[30vw] md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs uppercase tracking-[0.3em] text-sky">Player 2 · Status</span>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-sky">
            <span className="h-2 w-2 animate-pulse rounded-full bg-sky" /> Online
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/90 text-3xl">🥰</div>
          <div>
            <p className="font-funky text-2xl leading-tight">Chellakutty</p>
            <p className="text-sm text-ice/80">Far away, still my favourite teammate</p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-white/10 p-2.5"><dt className="text-ice/60">Distance</dt><dd className="font-semibold">Too far 😩</dd></div>
          <div className="rounded-xl bg-white/10 p-2.5"><dt className="text-ice/60">Connection</dt><dd className="font-semibold">Unbreakable 💙</dd></div>
          <div className="rounded-xl bg-white/10 p-2.5"><dt className="text-ice/60">Ping to my heart</dt><dd className="font-semibold">0 ms</dd></div>
          <div className="rounded-xl bg-white/10 p-2.5"><dt className="text-ice/60">Hugs pending</dt><dd className="font-semibold">∞</dd></div>
        </dl>
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs"><span className="text-ice/70">Missing you</span><span className="font-bold">100%</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
            <div className="gg-miss-bar h-full origin-left rounded-full bg-[linear-gradient(90deg,#7cc4ff,#1f3cff)]" />
          </div>
        </div>
      </div>

      {/* story lines */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[9vh] z-30 grid place-items-center px-[6vw] text-center">
        {gift.thanks.map((l, i) => (
          <p key={`t${i}`} className={`gg-t${i} col-start-1 row-start-1 max-w-[20ch] font-funky text-[8.5vw] leading-[1.1] text-white opacity-0 drop-shadow-[0_6px_30px_#040a2c] md:max-w-[26ch] md:text-[3.6vw]`}>
            {l}
          </p>
        ))}
        {gift.distance.map((l, i) => (
          <p key={`d${i}`} className={`gg-d${i} col-start-1 row-start-1 max-w-[24ch] font-funky text-[7vw] leading-[1.15] text-white opacity-0 md:max-w-[30ch] md:text-[3vw]`}>
            {l}
          </p>
        ))}
        <div className="col-start-1 row-start-1 flex flex-col items-center gap-3">
          <p className="gg-outro max-w-[26ch] text-lg font-semibold text-ice opacity-0 md:text-2xl">{gift.outro}</p>
          <p className="gg-joke max-w-[34ch] rounded-2xl bg-white/10 px-4 py-2 text-sm text-sky opacity-0 md:text-lg">{gift.outroJoke}</p>
        </div>
      </div>
    </section>
  );
}
