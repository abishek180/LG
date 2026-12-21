"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

/** A thick-bordered sticker that slaps onto the page when scrolled into view, then bobs. */
export default function StickerPop({
  children,
  className = "",
  size = "h-[18vw] w-[18vw] text-[9vw] md:h-[8vw] md:w-[8vw] md:text-[4vw]",
  bg = "bg-royal",
  rotate = -8,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  size?: string;
  bg?: string;
  rotate?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const el = ref.current!;
    gsap.fromTo(
      el,
      { scale: 0, rotate: rotate - 70 },
      { scale: 1, rotate, duration: 1, ease: "elastic.out(1, 0.45)", delay, scrollTrigger: { trigger: el, start: "top 95%", toggleActions: "play none none reverse" } },
    );
    gsap.to(el.firstElementChild, { y: -10, duration: gsap.utils.random(1.4, 2.2), repeat: -1, yoyo: true, ease: "sine.inOut" });
  });
  return (
    <span ref={ref} className={`pointer-events-none absolute z-30 ${className}`} aria-hidden>
      <span className={`sticker ${bg} ${size}`}>{children}</span>
    </span>
  );
}
