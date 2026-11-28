"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Mobile address bar show/hide fires resize events; recalculating every
// trigger on each one is the #1 cause of scroll jank on phones.
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.config({ force3D: true });

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Touch devices keep native scrolling (smoother + battery friendly);
    // Lenis only smooths wheel/trackpad input.
    const lenis = new Lenis({ lerp: reduce ? 1 : 0.1, smoothWheel: !reduce, syncTouch: false });
    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    // Lenis needs real elapsed time; lag smoothing would freeze the intro/scroll on slow frames
    gsap.ticker.lagSmoothing(0);

    // Web fonts change text size → recompute pin positions once they're in
    // (ScrollTrigger already refreshes on window load by itself)
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return <>{children}</>;
}
