"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { madeForUs } from "@/content/love";

const { heartbeat } = madeForUs;

/** 💗 Press & hold: real "lub-dub" haptics (Android) + sound + visuals. */
export default function Heartbeat() {
  const root = useRef<HTMLElement>(null);
  const heart = useRef<HTMLButtonElement>(null);
  const ripples = useRef<HTMLDivElement>(null);
  const bpmRef = useRef<HTMLSpanElement>(null);
  const [holding, setHolding] = useState(false);
  const [line, setLine] = useState(heartbeat.intro);
  const audio = useRef<AudioContext | null>(null);
  const timer = useRef<number>(0);

  useGSAP(
    () => {
      gsap.from(".hb-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      // idle "breathing" while untouched
      gsap.to(".hb-idle", { scale: 1.05, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" });
    },
    { scope: root },
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  /** soft synthesized thump (no audio file needed) */
  const thump = (gain: number, freq: number) => {
    const ctx = audio.current;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(freq * 0.55, ctx.currentTime + 0.12);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.2);
  };

  const ripple = () => {
    const r = document.createElement("span");
    r.className = "absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#ff8fb8]";
    ripples.current?.appendChild(r);
    gsap.fromTo(r, { scale: 0.6, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 1.4, ease: "power2.out", onComplete: () => r.remove() });
  };

  const start = (e: React.PointerEvent) => {
    e.preventDefault();
    if (holding) return;
    if (!audio.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audio.current = new AC();
    }
    void audio.current.resume();
    setHolding(true);
    const t0 = performance.now();
    let beats = 0;
    const beat = () => {
      const held = (performance.now() - t0) / 1000;
      const bpm = Math.min(118, 72 + held * 7); // races the longer she holds
      if (bpmRef.current) bpmRef.current.textContent = String(Math.round(bpm));
      // lub … dub
      navigator.vibrate?.([55, 110, 35]);
      thump(0.9, 62);
      setTimeout(() => thump(0.5, 48), 150);
      gsap.fromTo(heart.current, { scale: 1 }, { scale: 1.18, duration: 0.09, yoyo: true, repeat: 1, ease: "power2.out" });
      setTimeout(() => gsap.fromTo(heart.current, { scale: 1 }, { scale: 1.09, duration: 0.08, yoyo: true, repeat: 1 }), 150);
      ripple();
      beats++;
      setLine(heartbeat.during[Math.min(heartbeat.during.length - 1, Math.floor(beats / 3))]);
      timer.current = window.setTimeout(beat, 60000 / bpm);
    };
    beat();
  };

  const end = () => {
    if (!holding) return;
    clearTimeout(timer.current);
    navigator.vibrate?.(0);
    setHolding(false);
    setLine(heartbeat.during[heartbeat.during.length - 1]);
  };

  return (
    <section
      ref={root}
      className="relative flex min-h-svh w-full select-none flex-col items-center justify-center overflow-hidden px-[4vw] py-[12vh] text-center text-white"
      style={{ background: holding ? "radial-gradient(60% 50% at 50% 55%, #4a1f6b 0%, #14287a 45%, #040a2c 85%)" : "radial-gradient(60% 50% at 50% 55%, #14287a 0%, #081443 50%, #040a2c 85%)", transition: "background 1.2s ease" }}
    >
      <p className="hb-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Made only for us</p>
      <h2 className="hb-in mt-2 font-funky text-[10vw] leading-none md:text-[4.8vw]">{heartbeat.title}</h2>

      <div className="hb-in relative mt-[8vh] grid place-items-center">
        <div ref={ripples} className="pointer-events-none absolute inset-0" />
        <button
          ref={heart}
          onPointerDown={start}
          onPointerUp={end}
          onPointerLeave={end}
          onPointerCancel={end}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Press and hold to feel my heartbeat"
          className="relative touch-none"
        >
          <svg viewBox="0 0 100 92" className={`w-[52vw] max-w-[300px] drop-shadow-[0_0_50px_rgba(255,92,147,0.55)] ${holding ? "" : "hb-idle"}`}>
            <defs>
              <radialGradient id="hbFill" cx="40%" cy="35%" r="70%">
                <stop offset="0" stopColor="#ffc2d9" />
                <stop offset="0.5" stopColor="#ff5c93" />
                <stop offset="1" stopColor="#b3245f" />
              </radialGradient>
            </defs>
            <path d="M50 88 C 18 66, 2 44, 8 24 C 13 6, 35 0, 50 18 C 65 0, 87 6, 92 24 C 98 44, 82 66, 50 88 Z" fill="url(#hbFill)" />
            <ellipse cx="30" cy="26" rx="9" ry="5" fill="#fff" opacity="0.35" transform="rotate(-30 30 26)" />
          </svg>
        </button>
      </div>

      <p className="mt-[5vh] min-h-[2.6em] max-w-xl font-funky text-[6.5vw] leading-tight md:text-[2.4vw]">{line}</p>
      <p className={`mt-2 text-sm uppercase tracking-[0.3em] transition-opacity ${holding ? "text-[#ff8fb8] opacity-100" : "opacity-0"}`}>
        <span ref={bpmRef}>72</span> bpm · for you
      </p>
      <p className="mt-4 text-xs text-ice/50">Best with sound on · phones vibrate on Android</p>
    </section>
  );
}
