"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { madeForUs } from "@/content/love";

const { touch } = madeForUs;
// Stylised route: Chennai (top, east coast) → Kanyakumari (southern tip)
const ROUTE = "M 300 70 C 320 180, 250 250, 240 330 S 170 470, 150 560";
const CHARGE_SECONDS = 4.5;

type Phase = "idle" | "holding" | "connected" | "done";

/** hearts explode out of the map */
function burstFrom(section: HTMLElement | null) {
  const map = section?.querySelector(".ta-map");
  if (!map) return;
  const r = map.getBoundingClientRect();
  for (let i = 0; i < 30; i++) {
    const h = document.createElement("span");
    h.textContent = i % 3 ? "💙" : "💛";
    Object.assign(h.style, { position: "fixed", left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, zIndex: "70", pointerEvents: "none", fontSize: `${14 + Math.random() * 16}px` });
    document.body.appendChild(h);
    const a = Math.random() * Math.PI * 2;
    const d = 100 + Math.random() * 200;
    gsap.to(h, { x: Math.cos(a) * d, y: Math.sin(a) * d - 40, opacity: 0, duration: 1.5, ease: "power3.out", onComplete: () => h.remove() });
  }
}

/** 🫶 Hold her heart; "mine" answers from 900 km away and the line fills with light. */
export default function TouchAcross() {
  const root = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);
  const glow = useRef<SVGPathElement>(null);
  const sparks = useRef<SVGGElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const st = useRef({ holding: false, held: 0, charge: 0, mineOn: false, done: false });

  useGSAP(
    () => {
      gsap.from(".ta-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.to(".ta-pulse", { scale: 1.08, duration: 0.8, repeat: -1, yoyo: true, ease: "sine.inOut", transformOrigin: "50% 50%" });
    },
    { scope: root },
  );

  // simulation loop: charge while holding, sparks travel both ways
  useEffect(() => {
    const p = path.current!;
    const L = p.getTotalLength();
    const g = sparks.current!;
    // keep the nodes: React detaches refs before this effect is cleaned up
    const glowEl = glow.current!;
    const meterEl = meter.current;
    const dots = Array.from({ length: 10 }, (_, i) => {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", "5");
      c.setAttribute("fill", i % 2 ? "#ffe6ad" : "#7cc4ff");
      c.style.filter = "drop-shadow(0 0 6px #7cc4ff)";
      c.style.opacity = "0";
      g.appendChild(c);
      return c;
    });
    glowEl.style.strokeDasharray = `${L}`;
    glowEl.style.strokeDashoffset = `${L}`;

    const tick = (_t: number, deltaMs: number) => {
      const s = st.current;
      const dt = Math.min(0.25, deltaMs / 1000); // real time, any frame rate
      if (s.done) return;
      if (s.holding) {
        s.held += dt;
        if (!s.mineOn && s.held > 1.1) {
          s.mineOn = true;
          setPhase("connected");
          gsap.fromTo(".ta-mine", { scale: 0.6 }, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.4)", transformOrigin: "50% 50%" });
          navigator.vibrate?.(40);
        }
        if (s.mineOn) s.charge = Math.min(1, s.charge + dt / CHARGE_SECONDS);
      } else {
        s.charge = Math.max(0, s.charge - dt * 0.35);
      }
      // light fills the route from both ends toward the middle
      glowEl.style.strokeDashoffset = `${L * (1 - s.charge)}`;
      if (meterEl) meterEl.style.transform = `scaleX(${s.charge})`;
      // sparks: half travel down from Chennai, half up from Kanyakumari
      const active = s.holding && s.mineOn;
      dots.forEach((d, i) => {
        const dir = i % 2 ? 1 : -1;
        const phaseOff = (performance.now() / 1600 + i / dots.length) % 1;
        const at = dir > 0 ? phaseOff : 1 - phaseOff;
        const pt = p.getPointAtLength(at * L);
        d.setAttribute("cx", String(pt.x));
        d.setAttribute("cy", String(pt.y));
        d.style.opacity = active ? String(0.4 + Math.sin(phaseOff * Math.PI) * 0.6) : "0";
      });
      if (s.charge >= 1) {
        s.done = true;
        s.holding = false;
        setPhase("done");
        dots.forEach((d) => (d.style.opacity = "0"));
        navigator.vibrate?.([80, 60, 80, 60, 200]);
        gsap.fromTo(".ta-heart", { scale: 1 }, { scale: 1.5, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 50%" });
        gsap.fromTo(".ta-done", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1.8)", delay: 0.3 });
        burstFrom(root.current);
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      dots.forEach((d) => d.remove());
    };
  }, []);

  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    const s = st.current;
    if (s.done) return;
    s.holding = true;
    s.held = 0;
    if (!s.mineOn) setPhase("holding");
    navigator.vibrate?.(25);
  };
  const up = () => {
    const s = st.current;
    if (!s.holding) return;
    s.holding = false;
    if (!s.done) setPhase(s.mineOn ? "connected" : "idle");
  };
  const replay = () => {
    Object.assign(st.current, { holding: false, held: 0, charge: 0, mineOn: false, done: false });
    setPhase("idle");
    gsap.set(".ta-done", { opacity: 0 });
  };

  const status =
    phase === "idle" ? "Press and hold your heart in Chennai" : phase === "holding" ? touch.waiting : phase === "connected" ? touch.connected : "Connected 💙";

  return (
    <section ref={root} className="relative w-full select-none overflow-hidden bg-[radial-gradient(70%_60%_at_50%_50%,#14287a,#081443_55%,#040a2c)] px-[4vw] py-[12vh] text-white">
      <div className="grid items-center gap-[4vh] md:grid-cols-2 md:gap-[4vw]">
        <div className="text-center md:text-left">
          <p className="ta-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Made only for us</p>
          <h2 className="ta-in mt-2 font-mega text-[15vw] uppercase leading-[0.85] md:text-[7vw]">
            Touch across <span className="gold-shine">900 km</span>
          </h2>
          <p className="ta-in mt-4 text-lg text-ice/80 md:max-w-md md:text-xl">{touch.intro}</p>
          <p className="ta-in mt-6 min-h-[2.4em] font-funky text-[6vw] leading-tight text-champagne md:text-[2vw]">{status}</p>
          <div className="ta-in mx-auto mt-3 h-2 w-full max-w-sm overflow-hidden rounded-full bg-white/15 md:mx-0">
            <div ref={meter} className="h-full w-full origin-left rounded-full bg-[linear-gradient(90deg,#7cc4ff,#f5c56b)]" style={{ transform: "scaleX(0)" }} />
          </div>
          {phase === "done" && (
            <button onClick={replay} className="mt-5 rounded-full border border-gold/50 px-5 py-2 text-sm text-champagne">
              Hold again 💙
            </button>
          )}
        </div>

        <div className="ta-in ta-map relative mx-auto w-[86vw] max-w-[460px]">
          <svg viewBox="0 0 420 640" className="w-full">
            {/* faint coastline-ish backdrop */}
            <path d="M 330 40 C 360 160, 300 260, 290 340 C 280 430, 210 540, 160 600 C 120 560, 90 470, 110 380 C 130 290, 200 200, 250 90 Z" fill="rgba(124,196,255,0.06)" stroke="rgba(124,196,255,0.18)" strokeWidth="1.5" />
            {/* dotted route */}
            <path ref={path} d={ROUTE} fill="none" stroke="rgba(219,234,255,0.35)" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            {/* light filling the route */}
            <path ref={glow} d={ROUTE} fill="none" stroke="url(#taGrad)" strokeWidth="6" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px #7cc4ff)" }} />
            <defs>
              <linearGradient id="taGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7cc4ff" />
                <stop offset="1" stopColor="#f5c56b" />
              </linearGradient>
            </defs>
            <g ref={sparks} />

            {/* Kanyakumari: my heart (answers) */}
            <g className="ta-heart ta-mine" style={{ opacity: phase === "idle" || phase === "holding" ? 0.35 : 1, transition: "opacity 0.6s" }}>
              <path transform="translate(150 560) scale(0.55)" d="M0 30 C -40 0, -40 -40, -12 -42 C 0 -43, 0 -32, 0 -28 C 0 -32, 0 -43, 12 -42 C 40 -40, 40 0, 0 30 Z" fill="#7cc4ff" stroke="#fff" strokeWidth="3" />
            </g>
            <text x="150" y="612" textAnchor="middle" fill="#dbeaff" fontSize="16" fontWeight="700">Kanyakumari · me</text>
            <text x="300" y="22" textAnchor="middle" fill="#dbeaff" fontSize="16" fontWeight="700">Chennai · you</text>
          </svg>

          {/* Chennai: her heart (press & hold) */}
          <button
            onPointerDown={down}
            onPointerUp={up}
            onPointerLeave={up}
            onPointerCancel={up}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Press and hold your heart"
            className="ta-heart absolute touch-none"
            style={{ left: `${(300 / 420) * 100}%`, top: `${(70 / 640) * 100}%`, transform: "translate(-50%, -50%)" }}
          >
            <svg viewBox="-45 -50 90 85" className={`ta-pulse w-[22vw] max-w-[110px] drop-shadow-[0_0_30px_rgba(255,92,147,0.7)] ${phase === "holding" || phase === "connected" ? "scale-110" : ""}`}>
              <path d="M0 30 C -40 0, -40 -40, -12 -42 C 0 -43, 0 -32, 0 -28 C 0 -32, 0 -43, 12 -42 C 40 -40, 40 0, 0 30 Z" fill="#ff5c93" stroke="#fff" strokeWidth="3" />
            </svg>
          </button>
        </div>
      </div>

      <p className="ta-done mt-[5vh] text-center font-funky text-[8vw] leading-tight text-white opacity-0 drop-shadow-[0_6px_30px_#1f3cff] md:text-[3.4vw]">{touch.done}</p>
    </section>
  );
}
