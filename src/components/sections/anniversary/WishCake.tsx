"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { cakeState } from "@/components/three/CakeScene";
import { Fireworks, GOLD, MIX } from "@/lib/fireworks";
import { ordinal, useYearsTogether } from "@/lib/anniversary";
import { anniversary } from "@/content/love";

const CakeScene = dynamic(() => import("@/components/three/CakeScene"), { ssr: false });

type Phase = "idle" | "listening" | "done";
type Mic = { stream: MediaStream; ctx: AudioContext; raf: number } | null;

/** Stop listening and free the microphone. */
function releaseMic(ref: React.RefObject<Mic>) {
  const m = ref.current;
  if (!m) return;
  cancelAnimationFrame(m.raf);
  m.stream.getTracks().forEach((t) => t.stop());
  m.ctx.close();
  ref.current = null;
}

/** 🎂 Blow out one candle per year: by mic, or by tapping. */
export default function WishCake() {
  const root = useRef<HTMLElement>(null);
  const fwCanvas = useRef<HTMLCanvasElement>(null);
  const fw = useRef<Fireworks | null>(null);
  const years = useYearsTogether();
  const [phase, setPhase] = useState<Phase>("idle");
  const [left, setLeft] = useState(years);
  const [note, setNote] = useState(anniversary.cake.micHint);
  const mic = useRef<Mic>(null);

  // reset candles whenever the count changes (e.g. next anniversary)
  useEffect(() => {
    cakeState.lit = Array.from({ length: years }, () => true);
    cakeState.outAt = [];
  }, [years]);

  useEffect(() => {
    fw.current = new Fireworks(fwCanvas.current!);
    const onMove = (e: PointerEvent) => (cakeState.pointerX = (e.clientX / window.innerWidth) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      fw.current?.destroy();
      window.removeEventListener("pointermove", onMove);
      releaseMic(mic);
    };
  }, []);

  useGSAP(
    () => {
      gsap.from(".wc-in", {
        y: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
      gsap.utils.toArray<HTMLElement>(".wc-bokeh").forEach((b, i) => {
        gsap.to(b, { y: -40 - (i % 3) * 20, x: (i % 2 ? 1 : -1) * 20, opacity: 0.9, duration: 3 + (i % 4), repeat: -1, yoyo: true, ease: "sine.inOut" });
      });
    },
    { scope: root },
  );

  const stopMic = () => releaseMic(mic);

  const celebrate = () => {
    stopMic();
    cakeState.wind = 0;
    setPhase("done");
    const f = fw.current!;
    const w = f.w;
    const h = f.h;
    // a volley of rockets, then the words in sparks
    [0, 250, 500, 800, 1100].forEach((d, i) =>
      setTimeout(() => f.rocket(w * (0.2 + 0.15 * i), h * (0.2 + (i % 2) * 0.12), i % 2 ? GOLD : MIX), d),
    );
    gsap.fromTo(".wc-done", { opacity: 0, scale: 0.6, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: "elastic.out(1, 0.6)", delay: 0.5, stagger: 0.12 });
    gsap.to(".wc-ask", { opacity: 0, y: -20, duration: 0.4 });
  };

  /** Blow out the next lit candle. */
  const blowOne = () => {
    const lit = cakeState.lit;
    const idx = lit.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    if (!idx.length) return;
    const pickIdx = idx[(Math.random() * idx.length) | 0];
    lit[pickIdx] = false;
    cakeState.outAt[pickIdx] = performance.now();
    const remaining = idx.length - 1;
    setLeft(remaining);
    if (remaining === 0) setTimeout(celebrate, 700);
  };

  const gust = (strength = 1) => {
    gsap.killTweensOf(cakeState, "wind");
    gsap.fromTo(cakeState, { wind: strength }, { wind: 0, duration: 0.9, ease: "power2.out" });
  };

  const tapBlow = () => {
    if (phase === "done") return;
    gust(1);
    blowOne();
    if (Math.random() < 0.5) setTimeout(blowOne, 120);
  };

  const startMic = async () => {
    if (mic.current || phase === "done") return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      let blowMs = 0;
      let lastBlow = 0;
      let prev = performance.now();
      const loop = (now: number) => {
        const dt = now - prev;
        prev = now;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buf.length);
        // A blow is loud, broadband and sustained (~150ms)
        if (rms > 0.12) {
          blowMs += dt;
          cakeState.wind = Math.min(1, rms * 3);
          if (blowMs > 150 && now - lastBlow > 130) {
            lastBlow = now;
            blowOne();
          }
        } else {
          blowMs = Math.max(0, blowMs - dt * 2);
          cakeState.wind *= 0.9;
        }
        if (mic.current) mic.current.raf = requestAnimationFrame(loop);
      };
      mic.current = { stream, ctx, raf: requestAnimationFrame(loop) };
      setPhase("listening");
      setNote("I'm listening… blow! 💨");
    } catch {
      setNote("No mic? No problem. Tap the button to blow 💨");
    }
  };

  const relight = () => {
    cakeState.lit = Array.from({ length: years }, () => true);
    cakeState.outAt = [];
    setLeft(years);
    setPhase("idle");
    setNote(anniversary.cake.micHint);
    gsap.set(".wc-done", { opacity: 0 });
    gsap.to(".wc-ask", { opacity: 1, y: 0, duration: 0.4 });
  };

  return (
    <section
      ref={root}
      id="anniversary"
      className="relative h-svh min-h-[640px] w-full overflow-hidden"
      style={{ background: "radial-gradient(70% 55% at 50% 60%, #14287a 0%, #081443 50%, #040a2c 85%)" }}
    >
      {/* gold bokeh */}
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={i}
            className="wc-bokeh absolute rounded-full opacity-40 blur-[2px]"
            style={{
              left: `${(i * 61) % 100}%`,
              top: `${(i * 37) % 90}%`,
              width: `${6 + (i % 5) * 5}px`,
              height: `${6 + (i % 5) * 5}px`,
              background: i % 3 ? "#f5c56b" : "#7cc4ff",
            }}
          />
        ))}
      </div>

      {/* heading */}
      <div className="wc-ask absolute inset-x-0 top-[10vh] z-20 flex flex-col items-center gap-2 px-[5vw] text-center">
        <p className="wc-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">
          {anniversary.cake.kicker} · 9 December · {years} years
        </p>
        <h2 className="wc-in font-funky text-[11vw] leading-none text-white md:text-[5.5vw]">Make a wish</h2>
        <p className="wc-in max-w-xl text-base text-ice/80 md:text-xl">{anniversary.cake.prompt}</p>
      </div>

      {/* cake */}
      <div className="absolute inset-x-0 bottom-[25vh] top-[22vh] z-10 md:bottom-[14vh] md:top-[22vh]">
        <CakeScene candles={years} />
      </div>

      {/* controls */}
      <div className="wc-ask absolute inset-x-0 bottom-[5vh] z-20 flex flex-col items-center gap-3 px-6 text-center">
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={startMic}
            disabled={phase !== "idle"}
            className="rounded-full bg-[linear-gradient(135deg,#ffe6ad,#f5c56b)] px-6 py-3.5 font-bold text-ink shadow-[0_12px_40px_-12px_#f5c56b] transition hover:scale-105 disabled:opacity-60"
          >
            {phase === "listening" ? "🎤 Listening…" : "🎤 Blow with mic"}
          </button>
          <button onClick={tapBlow} className="glass rounded-full px-6 py-3.5 font-semibold text-white transition hover:scale-105 active:scale-95">
            💨 Tap to blow
          </button>
        </div>
        <p className="text-sm text-ice/70">
          {note} · <span className="font-semibold text-gold">{left}</span> candle{left === 1 ? "" : "s"} left
        </p>
      </div>

      {/* fireworks layer */}
      <canvas ref={fwCanvas} className="pointer-events-none absolute inset-0 z-30 h-full w-full" />

      {/* celebration */}
      <div className={`absolute inset-x-0 top-[9vh] z-40 flex flex-col items-center px-[4vw] text-center ${phase === "done" ? "" : "pointer-events-none"}`}>
        <p className="wc-done font-funky text-[7vw] leading-none text-white opacity-0 md:text-[3vw]">Happy</p>
        <h2 className="wc-done gold-shine font-mega text-[17vw] uppercase leading-[0.85] opacity-0 md:text-[9vw]">{ordinal(years)} Anniversary</h2>
        <p className="wc-done font-funky text-[8vw] leading-tight text-white opacity-0 drop-shadow-[0_6px_30px_#1f3cff] md:text-[3.6vw]">my Chellakutty 💙</p>
        <p className="wc-done mt-3 max-w-lg text-base text-ice/85 opacity-0 md:text-lg">{anniversary.cake.after}</p>
        {phase === "done" && (
          <button onClick={relight} className="wc-done mt-4 rounded-full border border-gold/50 px-5 py-2 text-sm text-champagne opacity-0">
            Relight the candles 🕯️
          </button>
        )}
      </div>
    </section>
  );
}
