"use client";

import { useEffect } from "react";
import { gsap } from "gsap";

/** Tiny blue hearts trailing the cursor (fine pointers only) */
export default function CursorHearts() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let last = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 60) return;
      last = now;

      const el = document.createElement("span");
      el.textContent = Math.random() > 0.5 ? "💙" : "🩵";
      Object.assign(el.style, {
        position: "fixed",
        left: `${e.clientX}px`,
        top: `${e.clientY}px`,
        pointerEvents: "none",
        zIndex: "70",
        fontSize: `${10 + Math.random() * 10}px`,
        transform: "translate(-50%, -50%)",
      });
      document.body.appendChild(el);
      gsap.to(el, {
        y: -40 - Math.random() * 40,
        x: (Math.random() - 0.5) * 40,
        rotation: (Math.random() - 0.5) * 60,
        opacity: 0,
        scale: 0.4,
        duration: 1.1,
        ease: "power2.out",
        onComplete: () => el.remove(),
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}
