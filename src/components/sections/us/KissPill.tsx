"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { kiss } from "@/content/us";

/** matvoyce "CONTACT MAT" pill: striped, rolls in on scroll; tap to send kisses. */
export default function KissPill() {
  const root = useRef<HTMLElement>(null);
  const [sent, setSent] = useState(0);
  useGSAP(
    () => {
      gsap.fromTo(".kp-pill", { xPercent: 60, rotate: 28, scale: 0.7 }, { xPercent: 0, rotate: -2, scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center 55%", scrub: 1 } });
      gsap.to(".kp-stripes", { backgroundPositionX: "113px", duration: 1.2, repeat: -1, ease: "none" });
    },
    { scope: root },
  );

  const send = (e: React.MouseEvent) => {
    setSent((n) => n + 1);
    navigator.vibrate?.(30);
    gsap.fromTo(".kp-pill", { scale: 0.96 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    for (let i = 0; i < 16; i++) {
      const k = document.createElement("span");
      k.textContent = kiss.burst[i % kiss.burst.length];
      Object.assign(k.style, { position: "fixed", left: `${e.clientX}px`, top: `${e.clientY}px`, zIndex: "70", pointerEvents: "none", fontSize: `${18 + (i % 4) * 6}px` });
      document.body.appendChild(k);
      const a = gsap.utils.random(0, Math.PI * 2);
      const d = gsap.utils.random(90, 240);
      gsap.to(k, { x: Math.cos(a) * d, y: Math.sin(a) * d - 80, rotation: gsap.utils.random(-90, 90), opacity: 0, duration: 1.3, ease: "power3.out", onComplete: () => k.remove() });
    }
  };

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-powder px-[4vw] py-[16vh]">
      <button
        onClick={send}
        data-cursor="MWAH!"
        className="kp-pill relative mx-auto block w-[92vw] max-w-[1100px] overflow-hidden rounded-full border-[6px] border-ink bg-gold py-[5vw] text-ink shadow-[0_14px_0_#040a2c] md:py-[3.4vw]"
      >
        <span
          className="kp-stripes absolute inset-0 opacity-50"
          style={{ backgroundImage: "repeating-linear-gradient(135deg,#ffe6ad 0 40px,transparent 40px 80px)" }}
          aria-hidden
        />
        <span className="relative block text-[11px] font-semibold uppercase tracking-[0.2em] md:text-sm">{kiss.small}</span>
        <span className="relative mt-1 block font-judge text-[11vw] leading-none md:text-[7vw]">{kiss.big} 😘</span>
      </button>
      <p className="mt-8 text-center font-judge text-sm text-ink md:text-base">{sent ? `${sent} kiss${sent > 1 ? "es" : ""} sent 💋 (delivered to Kanyakumari)` : "Tap it. I dare you."}</p>
    </section>
  );
}
