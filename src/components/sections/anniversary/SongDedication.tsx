"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { loveNotes, memes, song } from "@/content/love";
import { POSTERS } from "@/components/ui/FunkyPosters";

type Line = { t: number; text: string };

/** Parse LRC: "[mm:ss.xx] text" (multiple timestamps per line supported). */
function parseLrc(src: string): Line[] {
  const out: Line[] = [];
  for (const raw of src.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    const text = raw.replace(/\[[^\]]*\]/g, "").trim();
    for (const m of stamps) out.push({ t: +m[1] * 60 + +m[2], text: text || "♪" });
  }
  return out.sort((a, b) => a.t - b.t);
}

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Pinterest-style board: posters and memes interleaved
type Pin = { kind: "poster"; i: number } | { kind: "meme"; i: number };
const PINS: Pin[] = POSTERS.flatMap((_, i) => [{ kind: "poster", i } as Pin, ...(i < memes.length ? [{ kind: "meme", i } as Pin] : [])]);

function PinCard({ pin }: { pin: Pin }) {
  if (pin.kind === "poster") {
    const Poster = POSTERS[pin.i];
    return (
      <div className="aspect-[4/5] w-full overflow-hidden rounded-[24px] border-4 border-white bg-white shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)]">
        <Poster />
      </div>
    );
  }
  const m = memes[pin.i];
  return (
    <div className="aspect-[4/5] w-full overflow-hidden rounded-[24px] border-4 border-white bg-white text-ink shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)]">
      <p className="flex h-[24%] items-center justify-center bg-ink px-4 text-center font-mega text-base uppercase leading-tight tracking-wide text-white md:text-lg">{m.top}</p>
      <div className="grid h-[52%] place-items-center bg-[radial-gradient(circle_at_50%_40%,#dbeaff,#a9c8ff)] text-[16vw] md:text-[5vw]">{m.art}</div>
      <p className="flex h-[24%] items-center justify-center px-4 text-center font-mega text-base uppercase leading-tight tracking-wide md:text-lg">{m.bottom}</p>
    </div>
  );
}

/** 🎶 "I'm dedicating this song to you": vinyl, visualizer, animated lyrics, funky pin board. */
export default function SongDedication() {
  const root = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const viz = useRef<HTMLCanvasElement>(null);
  const lyricBox = useRef<HTMLDivElement>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const [lrc, setLrc] = useState<Line[]>([]);
  const [active, setActive] = useState(-1);
  const [pin, setPin] = useState(0);
  const [time, setTime] = useState({ cur: 0, dur: 0 });
  const [inView, setInView] = useState(false);

  // Real lyrics if an .lrc file exists, otherwise my love notes timed across the song
  const lines = useMemo<Line[]>(() => {
    if (lrc.length) return lrc;
    if (!time.dur) return [];
    return loveNotes.map((n) => ({ t: n.at * time.dur, text: n.text }));
  }, [lrc, time.dur]);
  const usingNotes = !lrc.length;

  useEffect(() => {
    fetch(song.lrc)
      .then((r) => (r.ok ? r.text() : ""))
      .then((t) => setLrc(t ? parseLrc(t) : []))
      .catch(() => setLrc([]));
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      gsap.from(".sd-in", { y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.utils.toArray<HTMLElement>(".sd-sticker").forEach((s, i) => {
        gsap.to(s, { y: -12, rotate: `+=${i % 2 ? 8 : -8}`, duration: 2 + i * 0.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
      });
    },
    { scope: root },
  );

  // spin the record + drop the needle while playing
  useGSAP(
    () => {
      const spin = gsap.to(".sd-vinyl", { rotation: "+=360", duration: 3.2, ease: "none", repeat: -1, paused: true });
      gsap.to(".sd-arm", { rotation: playing ? 22 : 0, duration: 0.8, ease: "power2.inOut" });
      if (playing) spin.play();
      return () => spin.kill();
    },
    { scope: root, dependencies: [playing] },
  );

  // pin board advances while the song plays
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setPin((p) => (p + 1) % PINS.length), 6000);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    gsap.fromTo(".sd-pin-front", { y: 60, rotate: -14, scale: 0.85, opacity: 0 }, { y: 0, rotate: -3, scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.7)" });
  }, [pin]);

  // active lyric: centre it, then animate its words in
  useEffect(() => {
    const box = lyricBox.current;
    const el = box?.querySelector<HTMLElement>(`[data-i="${active}"]`);
    if (!box || !el) return;
    gsap.to(box, { scrollTop: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2, duration: 0.7, ease: "power3.out" });
    gsap.fromTo(
      el.querySelectorAll(".sd-word"),
      { y: 28, opacity: 0, rotate: () => gsap.utils.random(-12, 12), scale: 0.6 },
      { y: 0, opacity: 1, rotate: 0, scale: 1, duration: 0.55, stagger: 0.07, ease: "back.out(2.4)" },
    );
  }, [active]);

  // per-frame: lyric index, beat pulse, radial visualizer
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const c = viz.current!;
    const ctx = c.getContext("2d")!;
    const freq = new Uint8Array(64);
    const pulse = gsap.quickTo(".sd-beat", "scale", { duration: 0.18, ease: "power2.out" });
    const draw = () => {
      const a = audio.current!;
      if (lines.length) {
        let idx = -1;
        for (let i = 0; i < lines.length; i++) if (lines[i].t <= a.currentTime + 0.15) idx = i;
        setActive((prev) => (prev === idx ? prev : idx));
      }
      const size = c.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.round(size * dpr)) c.width = c.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      if (analyser.current) {
        analyser.current.getByteFrequencyData(freq);
        // bass (lowest bins) drives the beat pulse
        const bass = (freq[1] + freq[2] + freq[3] + freq[4]) / (4 * 255);
        pulse(1 + Math.max(0, bass - 0.45) * 0.18);
        const cx = size / 2;
        const r0 = size * 0.36;
        for (let i = 0; i < freq.length; i++) {
          const v = freq[i] / 255;
          const ang = (i / freq.length) * Math.PI * 2 - Math.PI / 2;
          const len = 6 + v * size * 0.12;
          ctx.strokeStyle = i % 3 === 0 ? "rgba(245,197,107,0.9)" : "rgba(124,196,255,0.85)";
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r0, cx + Math.sin(ang) * r0);
          ctx.lineTo(cx + Math.cos(ang) * (r0 + len), cx + Math.sin(ang) * (r0 + len));
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      pulse(1);
    };
  }, [playing, lines]);

  const toggle = useCallback(async () => {
    const a = audio.current!;
    if (missing) return;
    if (!a.paused) {
      a.pause();
      return;
    }
    if (!analyser.current) {
      try {
        const ctx = new AudioContext();
        const src = ctx.createMediaElementSource(a);
        const an = ctx.createAnalyser();
        an.fftSize = 128;
        src.connect(an);
        an.connect(ctx.destination);
        analyser.current = an;
      } catch {
        /* visualizer is optional */
      }
    }
    try {
      await a.play();
    } catch {
      setMissing(true);
    }
  }, [missing]);

  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const a = audio.current!;
    if (!a.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = ((e.clientX - r.left) / r.width) * a.duration;
  };

  const next = (d: number) => setPin((p) => (p + d + PINS.length) % PINS.length);

  return (
    <section
      ref={root}
      className="relative w-full overflow-hidden px-[4vw] py-[12vh] text-white"
      style={{ background: "radial-gradient(70% 60% at 30% 40%, #14287a 0%, #081443 55%, #040a2c 90%)" }}
    >
      <audio
        ref={audio}
        src={song.file}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setMissing(true)}
        onLoadedMetadata={(e) => setTime({ cur: 0, dur: e.currentTarget.duration })}
        onTimeUpdate={(e) => setTime({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })}
      />

      {/* floating funky stickers */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {["✿", "★", "♥", "☺", "✦", "♪"].map((s, i) => (
          <span
            key={i}
            className="sd-sticker absolute font-funky text-4xl md:text-6xl"
            style={{ left: `${[6, 88, 14, 80, 48, 92][i]}%`, top: `${[14, 10, 78, 70, 6, 44][i]}%`, color: ["#f5c56b", "#7cc4ff", "#ff8fb8", "#f5c56b", "#a9b4ff", "#ff8fb8"][i], opacity: 0.55 }}
          >
            {s}
          </span>
        ))}
      </div>

      {/* header */}
      <div className="relative mb-[6vh] text-center">
        <p className="sd-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">A song for you</p>
        <h2 className="sd-in mx-auto mt-2 max-w-[18ch] font-funky text-[9vw] leading-[1.05] md:text-[4.4vw]">{song.dedication}</h2>
      </div>

      <div className="relative grid items-center gap-[6vh] md:grid-cols-[1fr_1.15fr_1fr] md:gap-[3vw]">
        {/* record player */}
        <div className="sd-in flex flex-col items-center gap-5">
          <div className="sd-beat relative aspect-square w-[72vw] md:w-[24vw]">
            <canvas ref={viz} className="pointer-events-none absolute -inset-[14%] h-[128%] w-[128%]" />
            <div className="sd-vinyl absolute inset-0 rounded-full shadow-[0_30px_80px_-20px_rgba(31,60,255,0.8)]" style={{ background: "repeating-radial-gradient(circle, #0b0d14 0 2px, #161a26 2px 4px)" }}>
              <div className="absolute inset-[32%] grid place-items-center rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffe6ad,#f5c56b_60%,#c8902a)] text-center text-ink">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest md:text-[10px]">For</p>
                  <p className="font-funky text-sm leading-tight md:text-base">Chellakutty</p>
                  <p className="text-xs">💙</p>
                </div>
              </div>
              <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
              <span className="absolute inset-[8%] rounded-full bg-[conic-gradient(from_200deg,transparent_0deg,rgba(255,255,255,0.12)_30deg,transparent_60deg)]" />
            </div>
            <div className="sd-arm absolute -right-[6%] -top-[4%] h-[62%] w-[6%] origin-top">
              <div className="mx-auto h-[10%] w-full rounded-full bg-[#cfd6e6]" />
              <div className="mx-auto h-[82%] w-[30%] rounded-full bg-[#aab3c7]" />
              <div className="mx-auto h-[10%] w-[120%] rounded bg-[#e6ebf5]" />
            </div>
          </div>

          <div className="text-center">
            <p className="font-funky text-2xl md:text-3xl">{song.title}</p>
            {song.artist && <p className="mx-auto max-w-xs text-xs text-ice/60 md:text-sm">{song.artist}</p>}
          </div>

          <div className="flex w-full max-w-sm items-center gap-3">
            <button
              onClick={toggle}
              aria-label={playing ? "Pause" : "Play"}
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#ffe6ad,#f5c56b)] text-2xl text-ink shadow-[0_12px_40px_-10px_#f5c56b] transition hover:scale-105 active:scale-95"
            >
              {playing ? "❚❚" : "▶"}
            </button>
            <div className="flex-1">
              <div onPointerDown={seek} className="h-2 cursor-pointer overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,#7cc4ff,#f5c56b)]" style={{ width: `${time.dur ? (time.cur / time.dur) * 100 : 0}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-xs text-ice/60">
                <span>{fmtTime(time.cur)}</span>
                <span>{time.dur ? fmtTime(time.dur) : "--:--"}</span>
              </div>
            </div>
          </div>
          {missing && (
            <p className="max-w-xs text-center text-xs text-champagne/80">
              🎵 The song file isn&apos;t added yet. Put it at <code>public{song.file}</code>.
            </p>
          )}
        </div>

        {/* animated lyrics / love notes */}
        <div className="sd-in glass relative h-[48vh] overflow-hidden rounded-[32px] md:h-[62vh]">
          <span className="absolute left-5 top-4 z-20 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
            {usingNotes ? "♪ Love notes for you" : "♪ Lyrics"}
          </span>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-[#0a1a5c] to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#0a1a5c] to-transparent" />
          <div ref={lyricBox} data-lenis-prevent className="relative h-full overflow-y-auto px-6 py-[22vh] text-center [scrollbar-width:none] md:px-8">
            {lines.length ? (
              lines.map((l, i) => (
                <p
                  key={i}
                  data-i={i}
                  className={`py-2.5 font-funky leading-snug transition-[color,font-size,opacity] duration-500 ${
                    i === active
                      ? "text-[7vw] text-white drop-shadow-[0_0_22px_rgba(124,196,255,0.95)] md:text-[2.2vw]"
                      : i < active
                        ? "text-lg text-ice/20 md:text-xl"
                        : "text-lg text-ice/35 md:text-xl"
                  }`}
                >
                  {i === active
                    ? l.text.split(" ").map((w, k) => (
                        <span key={k} className={`sd-word inline-block ${k % 4 === 2 ? "gold-shine" : ""}`}>
                          {w}&nbsp;
                        </span>
                      ))
                    : l.text}
                </p>
              ))
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-ice/70">
                <p className="text-4xl">🎶</p>
                <p className="font-funky text-2xl text-white">{song.note}</p>
                <p className="text-sm">Press play, close your eyes, and think of us.</p>
              </div>
            )}
          </div>
        </div>

        {/* Pinterest-style board */}
        <div className="sd-in flex flex-col items-center gap-4">
          <div className="relative w-[70vw] max-w-sm md:w-full">
            {/* cards peeking behind */}
            {[2, 1].map((d) => (
              <div
                key={d}
                className="absolute inset-0 origin-bottom opacity-70"
                style={{ transform: `rotate(${d === 2 ? 9 : 4}deg) translate(${d * 10}px, ${d * -6}px) scale(${1 - d * 0.04})` }}
              >
                <PinCard pin={PINS[(pin + d) % PINS.length]} />
              </div>
            ))}
            <div className="sd-pin-front sd-beat relative" style={{ transform: "rotate(-3deg)" }}>
              <PinCard pin={PINS[pin]} />
              {/* push pin */}
              <span className="absolute -top-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffb3d1,#ff5c93)] shadow-md" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => next(-1)} className="glass grid h-10 w-10 place-items-center rounded-full" aria-label="Previous">
              ‹
            </button>
            <span className="text-xs text-ice/60">
              {pin + 1}/{PINS.length}
            </span>
            <button onClick={() => next(1)} className="glass grid h-10 w-10 place-items-center rounded-full" aria-label="Next">
              ›
            </button>
          </div>
        </div>
      </div>

      {/* mini player while she keeps scrolling */}
      {playing && !inView && (
        <button onClick={toggle} className="glass fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full py-2 pl-2 pr-4 text-sm text-white" aria-label="Pause song">
          <span className="grid h-9 w-9 animate-spin place-items-center rounded-full bg-[radial-gradient(circle,#f5c56b_30%,#0b0d14_32%)] [animation-duration:3s]" />
          <span className="text-left leading-tight">
            <span className="block text-[10px] uppercase tracking-widest text-gold">Now playing</span>
            {song.title}
          </span>
          <span className="ml-1">❚❚</span>
        </button>
      )}
    </section>
  );
}
