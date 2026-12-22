/**
 * An original, DOOMBOX-inspired Xbox Series X built in pure CSS 3D:
 * silver armour plates, a sculpted mask with glowing green eyes, an armoured
 * belt with a silver medallion, and a green cape draped behind it.
 * (Our own drawing, not the official product photos.)
 */
const EYE = "#5dff8a";
const CAPE = "#1d6b3a";

function Medallion({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute aspect-square rounded-full ${className}`} style={{ background: "radial-gradient(circle at 35% 30%, #ffffff, #c9cfd4 35%, #6b7378 75%, #3a4045)", boxShadow: "0 2px 6px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(0,0,0,0.25)" }}>
      <div className="absolute inset-[22%] rounded-full" style={{ background: "radial-gradient(circle at 40% 35%, #e8ecef, #8a9298 70%)", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.5)" }} />
    </div>
  );
}

/** the sculpted iron mask on the front plate */
function Mask() {
  return (
    <svg viewBox="0 0 100 120" className="absolute left-1/2 top-[13%] w-[74%] -translate-x-1/2" aria-hidden>
      <defs>
        <linearGradient id="dbMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2f4f6" />
          <stop offset="0.35" stopColor="#b9c0c6" />
          <stop offset="0.7" stopColor="#7d868d" />
          <stop offset="1" stopColor="#4a5257" />
        </linearGradient>
        <filter id="dbGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* face plate */}
      <path d="M50 4 C 76 4, 92 20, 92 46 C 92 78, 78 106, 50 116 C 22 106, 8 78, 8 46 C 8 20, 24 4, 50 4 Z" fill="url(#dbMetal)" stroke="#2a2f33" strokeWidth="2" />
      {/* brow ridge */}
      <path d="M16 42 Q 50 28 84 42 L 84 48 Q 50 36 16 48 Z" fill="#5d666c" />
      {/* nose bridge */}
      <path d="M46 44 L 50 74 L 54 44 Z" fill="#8f979d" stroke="#3a4045" strokeWidth="0.8" />
      {/* glowing eye slits */}
      <g filter="url(#dbGlow)">
        <path className="db-eye" d="M20 52 L 42 50 L 40 58 L 22 58 Z" fill={EYE} />
        <path className="db-eye" d="M80 52 L 58 50 L 60 58 L 78 58 Z" fill={EYE} />
      </g>
      {/* mouth grille */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={32 + i * 8} y="84" width="3.4" height="16" rx="1.5" fill="#2a2f33" />
      ))}
      {/* rivets */}
      {[
        [18, 30],
        [82, 30],
        [16, 70],
        [84, 70],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill="#3a4045" />
      ))}
    </svg>
  );
}

export default function DoomBox() {
  const face = "absolute left-1/2 top-1/2 [backface-visibility:hidden]";
  const size = { width: "var(--w)", height: "var(--h)", margin: "calc(var(--h) / -2) 0 0 calc(var(--w) / -2)" };
  return (
    <div className="relative">
      {/* green cape draped behind the console */}
      <div className="db-cape pointer-events-none absolute left-1/2 top-[6%] h-[100%] w-[170%] -translate-x-1/2" aria-hidden>
        <div
          className="h-full w-full"
          style={{
            background: `repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0 6%, rgba(255,255,255,0.05) 9% 13%, rgba(0,0,0,0.18) 17% 20%), linear-gradient(180deg, #2f8f4e 0%, ${CAPE} 45%, #0c3a1e 100%)`,
            clipPath: "polygon(30% 0, 70% 0, 100% 92%, 88% 100%, 74% 94%, 60% 100%, 46% 94%, 32% 100%, 18% 94%, 0 100%)",
            filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))",
          }}
        />
        {/* cape clasps */}
        <Medallion className="left-[29%] top-[-2%] w-[9%]" />
        <Medallion className="right-[29%] top-[-2%] w-[9%]" />
      </div>

      <div
        className="xbx relative [transform-style:preserve-3d]"
        style={
          {
            "--h": "min(58svh, 96vw)",
            "--w": "calc(var(--h) / 2)",
            width: "var(--w)",
            height: "var(--h)",
            transform: "rotateX(-14deg) rotateY(-32deg)",
          } as React.CSSProperties
        }
      >
        {/* FRONT: silver armour plate with the mask and belt */}
        <div
          className={face}
          style={{
            ...size,
            transform: "translateZ(calc(var(--w) / 2))",
            background: "linear-gradient(160deg,#5a6267 0%,#2d3337 40%,#171b1e 100%)",
            borderRadius: "6px",
            boxShadow: "inset 0 0 0 2px rgba(201,207,212,0.35), inset 0 0 30px rgba(0,0,0,0.6)",
          }}
        >
          {/* plate seams */}
          <div className="absolute inset-x-[6%] top-[9%] h-px bg-white/15" />
          <div className="absolute inset-y-[6%] left-[6%] w-px bg-white/10" />
          <div className="absolute inset-y-[6%] right-[6%] w-px bg-white/10" />
          {/* shoulder medallions */}
          <Medallion className="left-[7%] top-[3%] w-[14%]" />
          <Medallion className="right-[7%] top-[3%] w-[14%]" />
          <Mask />
          {/* armoured belt + medallion buckle */}
          <div className="absolute inset-x-0 bottom-[17%] h-[7%]" style={{ background: "linear-gradient(180deg,#1a4d2c,#0e2e1a)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.12), 0 2px 4px rgba(0,0,0,0.6)" }} />
          <Medallion className="bottom-[14.5%] left-1/2 w-[22%] -translate-x-1/2" />
          {/* power button glows Doom green */}
          <div className="absolute bottom-[5%] left-[10%] grid aspect-square w-[11%] place-items-center rounded-full bg-[#0d0d0f]">
            <div className="xbx-power aspect-square w-[60%] rounded-full border-2" style={{ borderColor: EYE, boxShadow: `0 0 10px ${EYE}` }} />
          </div>
          <div className="xbx-sheen pointer-events-none absolute inset-0 rounded-[6px] bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.12)_45%,transparent_60%)]" />
        </div>

        {/* RIGHT side: dark armour with green trim + vents */}
        <div className={face} style={{ ...size, transform: "rotateY(90deg) translateZ(calc(var(--w) / 2))", background: "linear-gradient(180deg,#3a4247 0%,#1d2225 60%,#101315 100%)", borderRadius: "6px", boxShadow: `inset 0 0 0 3px ${CAPE}` }}>
          <div className="absolute inset-x-[10%] top-[5%] h-[16%] opacity-60" style={{ background: "repeating-linear-gradient(90deg,#0a0a0b 0 2px,transparent 2px 7px)" }} />
          <Medallion className="left-1/2 top-[44%] w-[26%] -translate-x-1/2" />
        </div>

        {/* LEFT side (shadow) */}
        <div className={face} style={{ ...size, transform: "rotateY(-90deg) translateZ(calc(var(--w) / 2))", background: "linear-gradient(180deg,#1a1f22,#08090a)", borderRadius: "6px", boxShadow: `inset 0 0 0 3px ${CAPE}` }} />

        {/* BACK */}
        <div className={face} style={{ ...size, transform: "rotateY(180deg) translateZ(calc(var(--w) / 2))", background: "#0c0e0f", borderRadius: "6px" }} />

        {/* TOP: vent dish glowing Doom green */}
        <div
          className={face}
          style={{ width: "var(--w)", height: "var(--w)", margin: "calc(var(--w) / -2) 0 0 calc(var(--w) / -2)", transform: "rotateX(90deg) translateZ(calc(var(--h) / 2))", background: "linear-gradient(135deg,#4a5257,#1d2225)", borderRadius: "6px" }}
        >
          <div className="absolute inset-[5%] overflow-hidden rounded-full" style={{ background: `radial-gradient(circle at 50% 50%, ${EYE}cc 0%, ${EYE}55 30%, #0b0b0c 70%)`, boxShadow: "inset 0 6px 18px rgba(0,0,0,0.9)" }}>
            <div className="absolute inset-0" style={{ background: "radial-gradient(circle, transparent 0 38%, #0b0b0c 42%)", backgroundSize: "9px 9px" }} />
          </div>
        </div>

        {/* BOTTOM */}
        <div className={face} style={{ width: "var(--w)", height: "var(--w)", margin: "calc(var(--w) / -2) 0 0 calc(var(--w) / -2)", transform: "rotateX(-90deg) translateZ(calc(var(--h) / 2))", background: "#060607" }} />
      </div>
    </div>
  );
}
