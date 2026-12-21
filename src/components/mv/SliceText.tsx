import type { CSSProperties, ReactNode } from "react";

/**
 * Text drawn as N horizontal bands (clip-path strips). Animate `.slice-band`
 * with different x offsets and it arrives "sliced & scrambled", then locks
 * together, like matvoyce's page titles.
 */
export default function SliceText({ children, className = "", bands = 3 }: { children: ReactNode; className?: string; bands?: number }) {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="invisible">{children}</span>
      {Array.from({ length: bands }).map((_, i) => {
        const top = (i * 100) / bands;
        const bottom = 100 - ((i + 1) * 100) / bands;
        return (
          <span
            key={i}
            aria-hidden
            className="slice-band absolute inset-0"
            style={{ clipPath: `inset(${top}% -30% ${bottom}% -30%)`, "--b": i } as CSSProperties}
          >
            {children}
          </span>
        );
      })}
    </span>
  );
}

/** Standard scramble-in: bands fly in from alternating sides and lock together. */
export const SLICE_FROM = (i: number) => ({ xPercent: [-38, 34, -22, 26][i % 4], skewX: [-14, 10, -8, 12][i % 4], opacity: 0 });
export const SLICE_TO = { xPercent: 0, skewX: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.07 };
