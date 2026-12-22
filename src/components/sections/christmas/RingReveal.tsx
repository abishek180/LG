"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import { christmas } from "@/content/occasions";

const { present } = christmas;

// ── hand geometry (viewBox 0 0 1000 1000, back of a hand, fingers up) ──
const SKIN = "#f1c3a0";
const SKIN_SHADE = "#dca07b";
const INK = "#040a2c";
const FINGERS = [
  { name: "index", base: [420, 650], tip: [392, 335], w: 70 },
  { name: "middle", base: [497, 640], tip: [497, 292], w: 74 },
  { name: "pinky", base: [640, 680], tip: [688, 440], w: 58 },
];
const RING_FINGER = { base: [572, 650], tip: [594, 330], w: 70 };
const THUMB = { base: [392, 780], tip: [262, 610], w: 80 };
// where the ring ends up: ~72% of the way down the ring finger
const RF_DIR = Math.atan2(RING_FINGER.base[1] - RING_FINGER.tip[1], RING_FINGER.base[0] - RING_FINGER.tip[0]);
const RF_ANGLE = (RF_DIR * 180) / Math.PI - 90; // tilt so the band wraps across the finger
const ON = { x: RING_FINGER.tip[0] + (RING_FINGER.base[0] - RING_FINGER.tip[0]) * 0.72, y: RING_FINGER.tip[1] + (RING_FINGER.base[1] - RING_FINGER.tip[1]) * 0.72 };
const TIP = { x: RING_FINGER.tip[0] - 4, y: RING_FINGER.tip[1] - 40 };

function Finger({ base, tip, w, nail = true }: { base: number[]; tip: number[]; w: number; nail?: boolean }) {
  const ang = (Math.atan2(tip[1] - base[1], tip[0] - base[0]) * 180) / Math.PI + 90;
  return (
    <g>
      <line x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} stroke={INK} strokeWidth={w + 10} strokeLinecap="round" />
      <line x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} stroke={SKIN} strokeWidth={w} strokeLinecap="round" />
      {/* soft shade down one side */}
      <line x1={base[0] + w * 0.22} y1={base[1]} x2={tip[0] + w * 0.22} y2={tip[1] + 10} stroke={SKIN_SHADE} strokeWidth={w * 0.25} strokeLinecap="round" opacity={0.5} />
      {/* knuckle creases */}
      {[0.42, 0.66].map((k) => {
        const x = tip[0] + (base[0] - tip[0]) * k;
        const y = tip[1] + (base[1] - tip[1]) * k;
        return <path key={k} d={`M ${x - w * 0.22} ${y} q ${w * 0.22} 6 ${w * 0.44} 0`} transform={`rotate(${ang} ${x} ${y})`} fill="none" stroke={SKIN_SHADE} strokeWidth={3} strokeLinecap="round" />;
      })}
      {nail && <rect x={tip[0] - w * 0.27} y={tip[1] - w * 0.12} width={w * 0.54} height={w * 0.62} rx={w * 0.26} transform={`rotate(${ang} ${tip[0]} ${tip[1]})`} fill="#ff8fb8" stroke={INK} strokeWidth={3} />}
    </g>
  );
}

/** The ring: rx 41 band (sized for the finger). back = far arc, front = near arc + diamond. */
function RingBack() {
  return <path d="M -41 0 A 41 14 0 0 1 41 0" fill="none" stroke="#b8862b" strokeWidth={10} strokeLinecap="round" />;
}
function RingFront() {
  return (
    <g>
      <defs>
        <linearGradient id="rrGold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b8862b" />
          <stop offset="0.3" stopColor="#ffe08a" />
          <stop offset="0.55" stopColor="#f5c56b" />
          <stop offset="0.8" stopColor="#fff1c4" />
          <stop offset="1" stopColor="#b8862b" />
        </linearGradient>
        <linearGradient id="rrIce" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#cfe8ff" />
          <stop offset="1" stopColor="#7cc4ff" />
        </linearGradient>
      </defs>
      <path d="M -41 0 A 41 14 0 0 0 41 0" fill="none" stroke="url(#rrGold)" strokeWidth={10} strokeLinecap="round" />
      {/* prongs + setting */}
      <path d="M -10 12 L -14 -6 M 10 12 L 14 -6" stroke="#f5c56b" strokeWidth={4} strokeLinecap="round" />
      <path d="M -12 12 Q 0 20 12 12" fill="none" stroke="#c8902a" strokeWidth={5} />
      {/* brilliant-cut diamond (side view): crown + pavilion facets */}
      <g className="rr-diamond" transform="translate(0 -14)">
        <polygon points="-22,0 -13,-12 13,-12 22,0" fill="url(#rrIce)" stroke={INK} strokeWidth={2} />
        <polygon points="-22,0 22,0 0,26" fill="#a9d2ff" stroke={INK} strokeWidth={2} />
        <path d="M -13 -12 L -7 0 L 0 -12 L 7 0 L 13 -12 M -22 0 L -7 0 L 0 26 L 7 0 L 22 0" fill="none" stroke="#ffffff" strokeOpacity={0.8} strokeWidth={1.4} />
        <polygon points="-7,0 0,-12 7,0" fill="#ffffff" opacity={0.7} />
        {/* glint */}
        <path className="rr-glint" d="M 10 -24 l 2 6 l 6 2 l -6 2 l -2 6 l -2 -6 l -6 -2 l 6 -2 Z" fill="#ffffff" />
      </g>
    </g>
  );
}

/**
 * 🎁 → 💍 → ✋ The last Christmas present: as she scrolls the lid blasts off,
 * golden rays burst out and a diamond ring rises, spinning. Then a hand slides
 * in and the ring flies over and slides onto the ring finger (the finger sits
 * between the band's back and front, so it really looks worn).
 */
export default function RingReveal() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      let sparkled = false;
      // idle loops
      gsap.to(".rr-wiggle", { rotation: 4, svgOrigin: "500 700", duration: 0.18, repeat: -1, yoyo: true, repeatDelay: 1.6, ease: "sine.inOut" });
      gsap.to(".rr-rays", { rotation: 360, svgOrigin: "500 560", duration: 30, repeat: -1, ease: "none" });
      gsap.to(".rr-glint", { scale: 1.6, opacity: 0.3, transformOrigin: "50% 50%", duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" });

      const ring = ".rr-ringB, .rr-ringF";
      // transform the ring around its own centre (its paths are drawn around 0,0)
      gsap.set(ring, { svgOrigin: "0 0", x: 500, y: 640, scale: 0.4, opacity: 0 });
      gsap.set(".rr-spin", { svgOrigin: "0 0" });
      gsap.set(".rr-hand, .rr-rfinger", { y: 700 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=420%",
          scrub: 0.9,
          pin: true,
          anticipatePin: 1,
          onUpdate: (s) => {
            if (s.progress > 0.8 && !sparkled) {
              sparkled = true;
              sparkle(el);
            } else if (s.progress < 0.75) sparkled = false;
          },
        },
      });
      // 1. open the present
      tl.to(".rr-hint", { opacity: 0, y: -20, duration: 0.05 }, 0.04)
        .to(".rr-lid", { y: -520, rotation: -38, svgOrigin: "500 545", opacity: 0, duration: 0.12, ease: "power3.out" }, 0.08)
        .fromTo(".rr-raysWrap", { opacity: 0, scale: 0.3, svgOrigin: "500 560" }, { opacity: 1, scale: 1, svgOrigin: "500 560", duration: 0.12 }, 0.1)
        // 2. the ring rises, spinning like a coin
        .to(ring, { opacity: 1, duration: 0.03 }, 0.12)
        .to(ring, { y: 400, scale: 3.1, duration: 0.18, ease: "power3.out" }, 0.12)
        .fromTo(".rr-spin", { scaleX: 1, svgOrigin: "0 0" }, { keyframes: { scaleX: [1, -1, 1, -1, 1] }, svgOrigin: "0 0", duration: 0.2, ease: "none" }, 0.12)
        .fromTo(".rr-cap1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06 }, 0.24)
        .to(".rr-box", { y: 480, opacity: 0, duration: 0.12, ease: "power2.in" }, 0.3)
        .to(".rr-raysWrap", { opacity: 0.35, duration: 0.1 }, 0.36)
        .to(".rr-cap1", { opacity: 0, y: -30, duration: 0.05 }, 0.42)
        // 3. a hand slides up
        .to(".rr-hand, .rr-rfinger", { y: 0, duration: 0.14, ease: "power3.out" }, 0.42)
        // 4. the ring flies to the fingertip, shrinks and lines up…
        .to(ring, { x: TIP.x, y: TIP.y, scale: 1, rotation: RF_ANGLE, duration: 0.12, ease: "power2.inOut" }, 0.56)
        // …then slides down onto the finger
        .to(ring, { x: ON.x, y: ON.y, duration: 0.12, ease: "power1.inOut" }, 0.68)
        .to(".rr-raysWrap", { opacity: 0.6, x: ON.x - 500, y: ON.y - 560, scale: 0.6, svgOrigin: "500 560", duration: 0.1 }, 0.72)
        .fromTo(".rr-cap2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06 }, 0.82)
        .to({}, { duration: 0.1 });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-[radial-gradient(70%_60%_at_55%_55%,#14287a,#081443_55%,#040a2c)] text-powder">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="rrRay" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff1c4" stopOpacity="0.9" />
            <stop offset="1" stopColor="#f5c56b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* golden light rays */}
        <g className="rr-raysWrap" opacity={0}>
          <circle cx="500" cy="560" r="260" fill="url(#rrRay)" />
          <g className="rr-rays">
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2;
              const b = a + 0.12;
              const r = 900;
              return <polygon key={i} points={`500,560 ${(500 + Math.cos(a) * r).toFixed(1)},${(560 + Math.sin(a) * r).toFixed(1)} ${(500 + Math.cos(b) * r).toFixed(1)},${(560 + Math.sin(b) * r).toFixed(1)}`} fill="#ffe6ad" opacity={0.16} />;
            })}
          </g>
        </g>

        {/* the hand (all but the ring finger) */}
        <g className="rr-hand">
          {/* wrist + gold bangle */}
          <rect x="400" y="820" width="220" height="260" fill={SKIN} stroke={INK} strokeWidth={5} />
          <ellipse cx="510" cy="880" rx="122" ry="24" fill="none" stroke="#f5c56b" strokeWidth={14} />
          <ellipse cx="510" cy="880" rx="122" ry="24" fill="none" stroke="#fff1c4" strokeWidth={3} strokeDasharray="10 18" />
          <Finger {...THUMB} />
          <path d="M 372 660 C 360 760, 380 850, 420 880 L 610 880 C 660 840, 690 760, 676 676 C 660 640, 400 620, 372 660 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
          {FINGERS.map((f) => (
            <Finger key={f.name} base={f.base} tip={f.tip} w={f.w} />
          ))}
          {/* knuckle dimples */}
          {[420, 497, 572, 640].map((x) => (
            <path key={x} d={`M ${x - 14} 690 q 14 -8 28 0`} fill="none" stroke={SKIN_SHADE} strokeWidth={3} strokeLinecap="round" />
          ))}
        </g>

        {/* ring, back half (goes behind the ring finger) */}
        <g className="rr-ringB" opacity={0}>
          <g className="rr-spin">
            <RingBack />
          </g>
        </g>

        {/* ring finger drawn between the two halves of the ring */}
        <g className="rr-rfinger">
          <Finger {...RING_FINGER} />
        </g>

        {/* ring, front half + diamond */}
        <g className="rr-ringF" opacity={0}>
          <g className="rr-spin">
            <RingFront />
          </g>
        </g>

        {/* the present */}
        <g className="rr-box">
          <g className="rr-wiggle">
            <rect x="385" y="560" width="230" height="190" rx="14" fill="#1f3cff" stroke="#fff" strokeWidth={8} />
            <rect x="482" y="560" width="36" height="190" fill="#f5c56b" />
            <g className="rr-lid">
              <rect x="365" y="515" width="270" height="58" rx="12" fill="#3d8bff" stroke="#fff" strokeWidth={8} />
              <rect x="482" y="515" width="36" height="58" fill="#f5c56b" />
              <path d="M 500 515 C 440 440, 380 480, 452 512 Z M 500 515 C 560 440, 620 480, 548 512 Z" fill="#f5c56b" stroke="#fff" strokeWidth={6} />
            </g>
          </g>
        </g>
      </svg>

      {/* captions */}
      <p className="rr-hint absolute inset-x-0 top-[14vh] text-center font-funky text-[6.5vw] text-champagne md:top-[12vh] md:text-[2.4vw]">{present.hint}</p>
      <div className="rr-cap1 pointer-events-none absolute inset-x-0 top-[12vh] px-[6vw] text-center opacity-0 md:inset-x-auto md:left-[6vw] md:top-1/2 md:w-[30vw] md:-translate-y-1/2 md:text-left">
        <h2 className="font-judge text-[11vw] leading-[0.95] md:text-[4.6vw]">
          <EchoText>{present.reveal}</EchoText>
        </h2>
        <p className="mt-3 text-base text-ice/80 md:text-xl">{present.revealSub}</p>
      </div>
      <div className="rr-cap2 pointer-events-none absolute inset-x-0 top-[10vh] px-[6vw] text-center opacity-0 md:inset-x-auto md:left-[6vw] md:top-1/2 md:w-[30vw] md:-translate-y-1/2 md:text-left">
        <h2 className="font-judge text-[11vw] leading-[0.95] md:text-[4.6vw]">
          <EchoText>{present.onHand}</EchoText>
        </h2>
        <p className="mt-3 font-funky text-[5.5vw] text-champagne md:text-[1.9vw]">{present.onHandSub}</p>
      </div>
    </section>
  );
}

/** sparkles + hearts burst from the diamond once the ring is on */
function sparkle(host: HTMLElement) {
  const d = host.querySelector(".rr-diamond")?.getBoundingClientRect();
  if (!d) return;
  const cx = d.left + d.width / 2;
  const cy = d.top + d.height / 2;
  navigator.vibrate?.([40, 40, 120]);
  for (let i = 0; i < 34; i++) {
    const s = document.createElement("span");
    s.textContent = ["✨", "💎", "💛", "💙"][i % 4];
    Object.assign(s.style, { position: "fixed", left: `${cx}px`, top: `${cy}px`, zIndex: "70", pointerEvents: "none", fontSize: `${14 + (i % 4) * 5}px` });
    document.body.appendChild(s);
    const a = gsap.utils.random(0, Math.PI * 2);
    const r = gsap.utils.random(80, 260);
    gsap.to(s, { x: Math.cos(a) * r, y: Math.sin(a) * r - 40, rotation: gsap.utils.random(-120, 120), opacity: 0, duration: 1.4, ease: "power3.out", onComplete: () => s.remove() });
  }
}
