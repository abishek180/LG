"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { trackEcho } from "@/lib/echo";

/**
 * Chromatic "echo" type: two offset copies (sky + gold by default) sit behind
 * the text and smear further out the faster she scrolls.
 */
export default function EchoText({
  children,
  className = "",
  colors = ["#7cc4ff", "#f5c56b"],
  offset = 0.045,
}: {
  children: ReactNode;
  className?: string;
  colors?: [string, string];
  offset?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => trackEcho(ref.current!), []);
  return (
    <span ref={ref} className={`echo ${className}`} style={{ "--ox": `${offset}em`, "--oy": `${offset}em` } as CSSProperties}>
      <span aria-hidden className="echo-l" style={{ color: colors[1], "--k": 2 } as CSSProperties}>
        {children}
      </span>
      <span aria-hidden className="echo-l" style={{ color: colors[0], "--k": 1 } as CSSProperties}>
        {children}
      </span>
      <span className="echo-main">{children}</span>
    </span>
  );
}
