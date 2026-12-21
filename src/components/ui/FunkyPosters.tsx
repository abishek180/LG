/**
 * Original "Pinterest-style" funky love posters, drawn in SVG.
 * Groovy 70s / Y2K sticker vibes in the site's blue + gold palette.
 */
const CREAM = "#fff4dc";
const INK = "#0a1a5c";
const ROYAL = "#1f3cff";
const SKY = "#7cc4ff";
const GOLD = "#f5c56b";
const PINK = "#ff8fb8";

function Daisy({ x, y, r, petal = "#ffffff", core = GOLD }: { x: number; y: number; r: number; petal?: string; core?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse key={i} rx={r * 0.38} ry={r} transform={`rotate(${i * 45}) translate(0 ${-r * 0.9})`} fill={petal} stroke={INK} strokeWidth={2.5} />
      ))}
      <circle r={r * 0.55} fill={core} stroke={INK} strokeWidth={2.5} />
    </g>
  );
}

function Checker({ id, a, b, size = 40 }: { id: string; a: string; b: string; size?: number }) {
  return (
    <pattern id={id} width={size * 2} height={size * 2} patternUnits="userSpaceOnUse">
      <rect width={size * 2} height={size * 2} fill={a} />
      <rect width={size} height={size} fill={b} />
      <rect x={size} y={size} width={size} height={size} fill={b} />
    </pattern>
  );
}

const HEART = "M0 30 C -40 0, -40 -40, -12 -42 C 0 -43, 0 -32, 0 -28 C 0 -32, 0 -43, 12 -42 C 40 -40, 40 0, 0 30 Z";

/** 1 · LOVE YOU MORE on a checkerboard, wavy groovy type */
function LoveYouMore() {
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full">
      <defs>
        <Checker id="ck1" a={CREAM} b={SKY} />
        <path id="wave1" d="M 20 205 Q 110 175 200 205 T 380 205" />
        <path id="wave2" d="M 20 320 Q 110 350 200 320 T 380 320" />
      </defs>
      <rect width="400" height="500" fill="url(#ck1)" />
      <rect x="18" y="18" width="364" height="464" rx="28" fill="none" stroke={INK} strokeWidth="6" />
      <text fontFamily="var(--font-shrikhand), cursive" fontSize="72" fill={ROYAL} stroke={INK} strokeWidth="4" paintOrder="stroke">
        <textPath href="#wave1" startOffset="50%" textAnchor="middle">love you</textPath>
      </text>
      <text fontFamily="var(--font-shrikhand), cursive" fontSize="84" fill={GOLD} stroke={INK} strokeWidth="4" paintOrder="stroke">
        <textPath href="#wave2" startOffset="50%" textAnchor="middle">more</textPath>
      </text>
      <Daisy x={70} y={80} r={30} />
      <Daisy x={335} y={430} r={34} petal={PINK} />
      <Daisy x={330} y={85} r={20} />
    </svg>
  );
}

/** 2 · Smiley heart sticker with sun rays */
function SmileyHeart() {
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full">
      <rect width="400" height="500" fill={ROYAL} />
      {Array.from({ length: 18 }).map((_, i) => (
        <rect key={i} x="195" y="-40" width="10" height="320" fill={i % 2 ? SKY : GOLD} opacity="0.45" transform={`rotate(${i * 20} 200 230)`} />
      ))}
      <g transform="translate(200 240) scale(3.6)">
        <path d={HEART} fill={PINK} stroke={INK} strokeWidth="2" />
        <circle cx="-11" cy="-12" r="3.2" fill={INK} />
        <circle cx="11" cy="-12" r="3.2" fill={INK} />
        <path d="M -12 -2 Q 0 10 12 -2" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="-17" cy="-4" r="3" fill="#ff5c93" opacity="0.6" />
        <circle cx="17" cy="-4" r="3" fill="#ff5c93" opacity="0.6" />
      </g>
      <text x="200" y="455" textAnchor="middle" fontFamily="var(--font-anton), Impact, sans-serif" fontSize="44" fill={CREAM} letterSpacing="2">
        YOU MAKE ME SMILE
      </text>
    </svg>
  );
}

/** 3 · U + ME = ∞ retro badge with zig-zag border */
function InfinityBadge() {
  const zig = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const r = i % 2 ? 150 : 168;
    return `${(200 + Math.cos(a) * r).toFixed(2)},${(250 + Math.sin(a) * r).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full">
      <defs>
        <Checker id="ck3" a={INK} b="#14287a" size={30} />
      </defs>
      <rect width="400" height="500" fill="url(#ck3)" />
      <polygon points={zig} fill={GOLD} stroke={CREAM} strokeWidth="5" />
      <circle cx="200" cy="250" r="122" fill={CREAM} stroke={INK} strokeWidth="5" />
      <text x="200" y="230" textAnchor="middle" fontFamily="var(--font-anton), Impact, sans-serif" fontSize="66" fill={ROYAL}>
        U + ME
      </text>
      <text x="200" y="320" textAnchor="middle" fontFamily="var(--font-shrikhand), cursive" fontSize="92" fill={PINK} stroke={INK} strokeWidth="3" paintOrder="stroke">
        = ∞
      </text>
      <text x="200" y="460" textAnchor="middle" fontFamily="var(--font-anton), Impact, sans-serif" fontSize="30" fill={GOLD} letterSpacing="6">
        SINCE 2018
      </text>
    </svg>
  );
}

/** 4 · She loves me (not an option) daisy */
function SheLovesMe() {
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full">
      <rect width="400" height="500" fill={PINK} />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M -20 ${60 + i * 70} Q 100 ${30 + i * 70} 200 ${60 + i * 70} T 420 ${60 + i * 70}`} fill="none" stroke="#ffb3d1" strokeWidth="18" />
      ))}
      <Daisy x={200} y={210} r={80} />
      <path d="M 200 290 Q 190 380 205 470" fill="none" stroke="#2f9e5b" strokeWidth="10" strokeLinecap="round" />
      <path d="M 202 380 Q 250 350 270 370 Q 240 395 202 390" fill="#3dbb6e" stroke={INK} strokeWidth="2.5" />
      <text x="200" y="440" textAnchor="middle" fontFamily="var(--font-shrikhand), cursive" fontSize="40" fill={INK}>
        she loves me
      </text>
      <text x="200" y="478" textAnchor="middle" fontFamily="var(--font-urbanist), sans-serif" fontWeight="800" fontSize="20" fill={INK}>
        (not loving me is not an option)
      </text>
    </svg>
  );
}

/** 5 · 8 YEARS 70s rainbow arch, in blue & gold */
function SeventiesArch() {
  const bands = [GOLD, "#ffe08a", SKY, ROYAL];
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full">
      <rect width="400" height="500" fill={CREAM} />
      {bands.map((c, i) => (
        <path key={i} d={`M ${40 + i * 26} 330 A ${160 - i * 26} ${160 - i * 26} 0 0 1 ${360 - i * 26} 330`} fill="none" stroke={c} strokeWidth="26" />
      ))}
      <g transform="translate(200 300) scale(1.1)">
        <path d={HEART} fill={PINK} stroke={INK} strokeWidth="2.5" />
      </g>
      <text x="200" y="405" textAnchor="middle" fontFamily="var(--font-shrikhand), cursive" fontSize="54" fill={ROYAL}>
        8 years of us
      </text>
      <text x="200" y="450" textAnchor="middle" fontFamily="var(--font-urbanist), sans-serif" fontWeight="800" fontSize="20" fill={INK} letterSpacing="4">
        GROOVY SINCE 2018 ✿
      </text>
    </svg>
  );
}

/** 6 · A flower in a hurricane (ties to the song) */
function FlowerHurricane() {
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full">
      <rect width="400" height="500" fill={INK} />
      {Array.from({ length: 9 }).map((_, i) => (
        <circle
          key={i}
          cx="200"
          cy="230"
          r={30 + i * 22}
          fill="none"
          stroke={i % 2 ? SKY : ROYAL}
          strokeWidth="8"
          strokeDasharray={`${60 + i * 20} ${30 + i * 6}`}
          transform={`rotate(${i * 37} 200 230)`}
          opacity={0.9 - i * 0.07}
        />
      ))}
      <Daisy x={200} y={230} r={34} petal={PINK} />
      <text x="200" y="440" textAnchor="middle" fontFamily="var(--font-shrikhand), cursive" fontSize="34" fill={CREAM}>
        my flower in a hurricane
      </text>
      <text x="200" y="474" textAnchor="middle" fontFamily="var(--font-urbanist), sans-serif" fontWeight="800" fontSize="18" fill={GOLD} letterSpacing="4">
        THAT&apos;S YOU, CHELLAKUTTY
      </text>
    </svg>
  );
}

/** 7 · Lover girl Y2K sparkle */
function LoverGirl() {
  const star = (x: number, y: number, s: number, c: string) => (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -20 C 2 -4, 4 -2, 20 0 C 4 2, 2 4, 0 20 C -2 4, -4 2, -20 0 C -4 -2, -2 -4, 0 -20 Z" fill={c} />
  );
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full">
      <defs>
        <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor={SKY} />
          <stop offset="0.55" stopColor={ROYAL} />
          <stop offset="1" stopColor="#dbeaff" />
        </linearGradient>
        <radialGradient id="y2kbg" cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#ffd1e6" />
          <stop offset="1" stopColor="#a9b4ff" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#y2kbg)" />
      {star(70, 90, 1.6, "#fff")}
      {star(330, 130, 1.1, GOLD)}
      {star(320, 400, 1.8, "#fff")}
      {star(80, 410, 1, GOLD)}
      <text x="200" y="220" textAnchor="middle" fontFamily="var(--font-shrikhand), cursive" fontSize="96" fill="url(#chrome)" stroke={INK} strokeWidth="4" paintOrder="stroke">
        lover
      </text>
      <text x="200" y="320" textAnchor="middle" fontFamily="var(--font-shrikhand), cursive" fontSize="96" fill="url(#chrome)" stroke={INK} strokeWidth="4" paintOrder="stroke">
        girl
      </text>
      <text x="200" y="380" textAnchor="middle" fontFamily="var(--font-urbanist), sans-serif" fontWeight="800" fontSize="22" fill={INK} letterSpacing="5">
        ★ MINE ★ FOREVER ★
      </text>
    </svg>
  );
}

export const POSTERS = [LoveYouMore, SmileyHeart, InfinityBadge, SheLovesMe, SeventiesArch, FlowerHurricane, LoverGirl];
