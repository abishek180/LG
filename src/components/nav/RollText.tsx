import type { CSSProperties } from "react";

/**
 * Rolling-letter text: every letter is stacked twice and rolls up one by one
 * when any ancestor with `.roll-host` is hovered or focused.
 */
export default function RollText({ text, className = "", alt }: { text: string; className?: string; alt?: string }) {
  return (
    <span className={`roll ${className}`} aria-label={text}>
      {[...text].map((c, i) => {
        const ch = c === " " ? " " : c;
        return (
          <span key={i} className="roll-ch" style={{ "--i": i } as CSSProperties} aria-hidden>
            <span className="roll-in">
              <span>{ch}</span>
              <span className="roll-alt" style={alt ? { color: alt } : undefined}>
                {ch}
              </span>
            </span>
          </span>
        );
      })}
    </span>
  );
}
