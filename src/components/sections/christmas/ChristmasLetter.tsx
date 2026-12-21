"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import { christmas } from "@/content/occasions";

const { letter, present } = christmas;

/** 💌 A "Dear Santa" letter, then a present that takes four taps to open… and it's me. */
export default function ChristmasLetter() {
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLButtonElement>(null);
  const [taps, setTaps] = useState(0);
  const opened = taps > present.taps.length;

  useGSAP(
    () => {
      gsap.fromTo(".cl-paper", { rotate: -8, y: 80, scale: 0.9 }, { rotate: -1.5, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".cl-paper", start: "top bottom", end: "top 30%", scrub: 1 } });
      gsap.from(".cl-line", { y: 24, opacity: 0, stagger: 0.18, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".cl-paper", start: "top 60%" } });
      gsap.to(".cl-box-in", { rotate: 3, duration: 0.2, repeat: -1, yoyo: true, repeatDelay: 1.8, ease: "sine.inOut" });
    },
    { scope: root },
  );

  const tap = () => {
    if (opened) return;
    const n = taps + 1;
    navigator.vibrate?.(n > present.taps.length ? [80, 50, 200] : 35);
    if (n <= present.taps.length) {
      gsap.fromTo(box.current, { scale: 1 }, { scale: 1 + n * 0.08, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" });
      gsap.fromTo(box.current, { rotate: 0 }, { keyframes: { rotate: [-10, 10, -6, 6, 0] }, duration: 0.45 });
      setTaps(n);
      return;
    }
    const r = box.current!.getBoundingClientRect();
    gsap
      .timeline({ onComplete: () => setTaps(n) })
      .to(".cl-lid", { y: -160, rotate: -40, opacity: 0, duration: 0.6, ease: "power3.out" })
      .to(".cl-body", { scaleY: 0.2, opacity: 0, duration: 0.4, ease: "power2.in" }, 0.15);
    for (let i = 0; i < 60; i++) {
      const h = document.createElement("span");
      h.textContent = ["💙", "💛", "🩵", "✨", "🎄"][i % 5];
      Object.assign(h.style, { position: "fixed", left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, zIndex: "70", pointerEvents: "none", fontSize: `${16 + Math.random() * 20}px` });
      document.body.appendChild(h);
      const a = Math.random() * Math.PI * 2;
      const d = 140 + Math.random() * 300;
      gsap.to(h, { x: Math.cos(a) * d, y: Math.sin(a) * d - 80, rotation: gsap.utils.random(-180, 180), opacity: 0, duration: 1.8, ease: "power3.out", onComplete: () => h.remove() });
    }
  };

  useGSAP(
    () => {
      if (!opened) return;
      gsap.fromTo(".cl-reveal", { scale: 0.4, opacity: 0, rotate: -12 }, { scale: 1, opacity: 1, rotate: 0, duration: 1.2, ease: "elastic.out(1, 0.5)" });
      gsap.fromTo(".cl-sub", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.6 });
    },
    { scope: root, dependencies: [opened] },
  );

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-ink px-[4vw] pb-[16vh] pt-[8vh] text-ink">
      <div className="cl-paper relative mx-auto max-w-3xl rounded-[1.6rem] border-[5px] border-white bg-[#fff8e8] px-[7vw] py-[8vh] shadow-[14px_16px_0_#1f3cff] md:rounded-[2.2rem] md:px-[4.5vw]">
        <span className="sticker absolute -right-4 -top-6 h-16 w-16 rotate-12 bg-royal text-3xl md:-right-8 md:-top-8 md:h-24 md:w-24 md:text-5xl">🎅</span>
        <p className="cl-line font-funky text-[8vw] text-royal md:text-[3.2vw]">{letter.greeting}</p>
        {letter.paragraphs.map((p) => (
          <p key={p} className="cl-line mt-5 text-lg leading-relaxed md:text-xl">
            {p}
          </p>
        ))}
        <p className="cl-line mt-8 text-lg font-semibold md:text-xl">{letter.signoff}</p>
        <p className="cl-line mt-1 font-funky text-[7vw] text-royal md:text-[2.6vw]">{letter.signature}</p>
      </div>

      <div className="mt-[12vh] flex flex-col items-center text-center text-powder">
        {!opened ? (
          <>
            <button ref={box} onClick={tap} className="relative touch-manipulation" aria-label="Open the present">
              <svg viewBox="0 0 140 150" className="cl-box-in w-[52vw] max-w-[280px] overflow-visible drop-shadow-[0_24px_40px_rgba(31,60,255,0.6)]">
                <g className="cl-body" style={{ transformOrigin: "70px 145px" }}>
                  <rect x="16" y="62" width="108" height="84" rx="10" fill="#1f3cff" stroke="#fff" strokeWidth="5" />
                  <rect x="62" y="62" width="16" height="84" fill="#f5c56b" />
                </g>
                <g className="cl-lid" style={{ transformOrigin: "70px 50px" }}>
                  <rect x="8" y="42" width="124" height="26" rx="8" fill="#3d8bff" stroke="#fff" strokeWidth="5" />
                  <rect x="62" y="42" width="16" height="26" fill="#f5c56b" />
                  <path d="M70 42 C 46 6, 18 26, 48 40 Z M70 42 C 94 6, 122 26, 92 40 Z" fill="#f5c56b" stroke="#fff" strokeWidth="4" />
                </g>
              </svg>
            </button>
            <p className="mt-6 font-funky text-[7vw] text-champagne md:text-[2.4vw]">{taps === 0 ? present.hint : present.taps[taps - 1]}</p>
          </>
        ) : (
          <>
            <h2 className="cl-reveal font-judge text-[16vw] md:text-[10vw]">
              <EchoText>{present.reveal}</EchoText>
            </h2>
            <p className="cl-sub mt-6 text-lg text-ice/85 md:text-2xl">{present.sub}</p>
          </>
        )}
      </div>
    </section>
  );
}
