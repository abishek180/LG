import type { CSSProperties } from "react";

/**
 * Scroll-driven illustrations for the talents section. Each reads two CSS
 * variables from its card, set every scroll frame:
 *   --p  local progress 0 → 1 while the card is on stage
 *   --j  sin(π·p), a 0 → 1 → 0 "bounce"
 * Pure CSS calc(), so scrolling never re-renders React.
 */

const INK = "#040a2c";
const S = { stroke: INK, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
// a path that draws itself as --p grows (needs pathLength={1})
const draw = (from = 0, span = 1): CSSProperties => ({
  strokeDasharray: 1,
  strokeDashoffset: `calc(1 - clamp(0, (var(--p) - ${from}) / ${span}, 1))`,
});
const box: CSSProperties = { transformBox: "fill-box", transformOrigin: "center" };

function Cook() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      {/* steam */}
      {[70, 100, 130].map((x, i) => (
        <path key={x} pathLength={1} d={`M${x} 112 C ${x - 12} 96, ${x + 12} 84, ${x} 68 S ${x - 10} 44, ${x} 30`} fill="none" {...S} stroke="#ffffff" strokeWidth={6} style={draw(0.1 + i * 0.12, 0.5)} />
      ))}
      {/* tossed dosa */}
      <g style={{ ...box, transform: "translateY(calc(var(--j) * -70px)) rotate(calc(var(--p) * 540deg))" }}>
        <ellipse cx="100" cy="128" rx="40" ry="10" fill="#f5c56b" {...S} />
        <ellipse cx="92" cy="126" rx="10" ry="3" fill="#c8902a" />
        <ellipse cx="112" cy="130" rx="7" ry="2" fill="#c8902a" />
      </g>
      {/* pan */}
      <path d="M50 140 Q100 168 150 140 L146 152 Q100 178 54 152 Z" fill="#1f3cff" {...S} />
      <path d="M150 144 L192 132" {...S} strokeWidth={10} />
      {/* rising hearts */}
      {[60, 140].map((x, i) => (
        <text key={x} x={x} y="60" fontSize="22" textAnchor="middle" style={{ opacity: "var(--j)", transform: `translateY(calc(var(--p) * -${30 + i * 20}px))` }}>
          ♥
        </text>
      ))}
    </svg>
  );
}

function Crochet() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      {/* yarn heart drawn by the thread */}
      <path pathLength={1} d="M36 150 C 60 150, 70 140, 100 150 C 70 120, 60 96, 78 82 C 92 72, 100 84, 100 92 C 100 84, 108 72, 122 82 C 140 96, 130 120, 100 150" fill="none" stroke="#ff5c93" strokeWidth={7} strokeLinecap="round" style={draw(0, 0.85)} />
      {/* yarn ball (shrinks as it unspools) */}
      <g style={{ ...box, transform: "scale(calc(1 - var(--p) * 0.35)) rotate(calc(var(--p) * -720deg))" }}>
        <circle cx="36" cy="150" r="24" fill="#ff8fb8" {...S} />
        <path d="M18 140 Q36 128 54 142 M16 154 Q36 140 56 156 M24 168 Q40 150 52 166" fill="none" {...S} strokeWidth={3} />
      </g>
      {/* hook */}
      <g style={{ ...box, transform: "rotate(calc(var(--j) * 25deg - 10deg))" }}>
        <path d="M150 40 L176 150" {...S} strokeWidth={8} stroke="#c0c8e8" />
        <path d="M150 40 q-8 -6 -4 -14" fill="none" {...S} strokeWidth={6} stroke="#c0c8e8" />
      </g>
      <text x="150" y="182" fontSize="20" textAnchor="middle" style={{ opacity: "clamp(0, (var(--p) - 0.8) * 5, 1)" }}>
        ✨
      </text>
    </svg>
  );
}

function Dance() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      {/* spotlight */}
      <path d="M80 0 L120 0 L170 190 L30 190 Z" fill="#ffffff" style={{ opacity: "calc(0.15 + var(--j) * 0.35)" }} />
      {/* motion trails swirling */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx="100" cy="150" rx={40 + i * 16} ry={10 + i * 4} fill="none" stroke={["#1f3cff", "#ff5c93", "#f5c56b"][i]} strokeWidth={4} pathLength={1} style={{ strokeDasharray: "0.3 0.7", strokeDashoffset: `calc(var(--p) * ${-2 - i})` }} />
      ))}
      {/* dancer */}
      <text x="100" y="140" fontSize="92" textAnchor="middle" style={{ ...box, transform: "rotate(calc((var(--p) - 0.5) * 30deg)) translateY(calc(var(--j) * -14px))" }}>
        💃
      </text>
      {/* notes */}
      {[40, 160, 52, 150].map((x, i) => (
        <text key={i} x={x} y={90 + (i % 2) * 30} fontSize="24" textAnchor="middle" fill={INK} style={{ opacity: "var(--j)", transform: `translateY(calc(var(--p) * -${20 + i * 10}px))` }}>
          {i % 2 ? "♫" : "♪"}
        </text>
      ))}
    </svg>
  );
}

function Sing() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      {/* sound waves pulse out */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M${128 + i * 16} ${70 - i * 12} Q ${146 + i * 22} 90, ${128 + i * 16} ${110 + i * 12}`} fill="none" {...S} stroke="#1f3cff" style={{ opacity: `clamp(0, var(--p) * 3 - ${i * 0.6}, 1)` }} />
          <path d={`M${72 - i * 16} ${70 - i * 12} Q ${54 - i * 22} 90, ${72 - i * 16} ${110 + i * 12}`} fill="none" {...S} stroke="#1f3cff" style={{ opacity: `clamp(0, var(--p) * 3 - ${i * 0.6}, 1)` }} />
        </g>
      ))}
      {/* mic */}
      <g style={{ ...box, transform: "rotate(calc(var(--j) * -8deg))" }}>
        <rect x="80" y="40" width="40" height="70" rx="20" fill="#dbeaff" {...S} />
        <path d="M84 60 H116 M84 74 H116 M84 88 H116" {...S} strokeWidth={3} />
        <path d="M70 92 Q70 128 100 128 Q130 128 130 92" fill="none" {...S} />
        <path d="M100 128 V160 M80 162 H120" {...S} />
      </g>
      {/* floating notes */}
      {[0, 1, 2, 3].map((i) => (
        <text key={i} x={40 + i * 40} y="190" fontSize="26" textAnchor="middle" fill={["#ff5c93", "#1f3cff", "#c8902a", "#ff5c93"][i]} style={{ opacity: "var(--j)", transform: `translateY(calc(var(--p) * -${60 + i * 25}px)) rotate(${i * 10 - 15}deg)` }}>
          {i % 2 ? "♫" : "♪"}
        </text>
      ))}
    </svg>
  );
}

function Genius() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      {/* rays */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const x1 = (100 + Math.cos(a) * 62).toFixed(1);
        const y1 = (86 + Math.sin(a) * 62).toFixed(1);
        const x2 = (100 + Math.cos(a) * 86).toFixed(1);
        const y2 = (86 + Math.sin(a) * 86).toFixed(1);
        return <path key={i} pathLength={1} d={`M${x1} ${y1} L${x2} ${y2}`} {...S} stroke="#f5c56b" strokeWidth={6} style={draw(0.35, 0.4)} />;
      })}
      {/* bulb fills with light */}
      <circle cx="100" cy="86" r="44" fill="#ffe08a" style={{ opacity: "clamp(0.1, var(--p) * 1.6, 1)" }} />
      <path d="M100 42 C 70 42, 56 66, 62 88 C 66 104, 80 112, 82 128 H118 C 120 112, 134 104, 138 88 C 144 66, 130 42, 100 42 Z" fill="none" {...S} />
      <path d="M84 140 H116 M88 152 H112" {...S} />
      <path pathLength={1} d="M88 100 Q94 84 100 100 Q106 84 112 100" fill="none" {...S} strokeWidth={4} style={draw(0, 0.4)} />
      {/* orbiting formulas */}
      <g style={{ ...box, transformOrigin: "100px 86px", transformBox: "view-box", transform: "rotate(calc(var(--p) * 200deg))" }}>
        {["E=mc²", "π", "∑", "√x"].map((f, i) => (
          <text key={f} x={100 + Math.round(Math.cos(i * 1.57) * 92)} y={92 + Math.round(Math.sin(i * 1.57) * 92)} fontSize="16" fontWeight="900" fontStyle="italic" textAnchor="middle" fill="#1f3cff">
            {f}
          </text>
        ))}
      </g>
    </svg>
  );
}

function Hustle() {
  const bars = [40, 62, 84, 110, 140];
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      <path d="M20 180 H184" {...S} />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={30 + i * 30}
          y={180 - h}
          width="22"
          height={h}
          rx="4"
          fill={i === bars.length - 1 ? "#1f3cff" : "#ffffff"}
          {...S}
          strokeWidth={4}
          style={{ transformBox: "fill-box", transformOrigin: "bottom", transform: `scaleY(clamp(0.05, (var(--p) - ${i * 0.1}) * 2, 1))` }}
        />
      ))}
      {/* rocket arrow */}
      <path pathLength={1} d="M24 150 L70 120 L104 132 L170 50" fill="none" stroke="#ff5c93" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={draw(0.25, 0.55)} />
      <path d="M150 48 L172 46 L170 68" fill="none" stroke="#ff5c93" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: "clamp(0, (var(--p) - 0.75) * 5, 1)" }} />
      <text x="40" y="60" fontSize="28" style={{ opacity: "var(--j)", transform: "translateY(calc(var(--j) * -10px))" }}>
        💪
      </text>
    </svg>
  );
}

export const TALENT_ART: Record<string, () => React.JSX.Element> = { cook: Cook, crochet: Crochet, dance: Dance, sing: Sing, genius: Genius, hustle: Hustle };
