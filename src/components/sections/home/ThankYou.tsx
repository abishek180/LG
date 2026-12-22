"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import { thankYou } from "@/content/home";

const ZIGZAG = "polygon(0 0, 100% 0, 100% calc(100% - 10px), 95% 100%, 90% calc(100% - 10px), 85% 100%, 80% calc(100% - 10px), 75% 100%, 70% calc(100% - 10px), 65% 100%, 60% calc(100% - 10px), 55% 100%, 50% calc(100% - 10px), 45% 100%, 40% calc(100% - 10px), 35% 100%, 30% calc(100% - 10px), 25% 100%, 20% calc(100% - 10px), 15% 100%, 10% calc(100% - 10px), 5% 100%, 0 calc(100% - 10px))";

/**
 * "Thank you" receipt: a little printer prints a receipt line by line as she
 * scrolls (every line a thank-you), totals it to "Everything", and a big
 * THANK YOU stamp slams on with a burst of hearts.
 */
export default function ThankYou() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const printer = el.querySelector<HTMLElement>(".ty-printer")!;
      let burst = false;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=280%",
          scrub: 0.8,
          pin: true,
          anticipatePin: 1,
          onUpdate: (s) => {
            // printer jitters while paper is moving
            const printing = s.progress > 0.12 && s.progress < 0.72;
            gsap.set(printer, { x: printing ? Math.sin(s.progress * 400) * 1.5 : 0 });
            if (s.progress > 0.84 && !burst) {
              burst = true;
              hearts(el);
            } else if (s.progress < 0.8) burst = false;
          },
        },
      });
      tl.fromTo(".ty-row-a", { xPercent: 0 }, { xPercent: -30, duration: 1 }, 0)
        .fromTo(".ty-row-b", { xPercent: -30 }, { xPercent: 0, duration: 1 }, 0)
        .fromTo(".ty-head", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08, ease: "power2.out" }, 0)
        .fromTo(printer, { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.1, ease: "back.out(2)" }, 0.02)
        // the receipt feeds out of the slot
        .fromTo(".ty-paper", { yPercent: -100 }, { yPercent: 0, duration: 0.58, ease: "power1.inOut" }, 0.12)
        .fromTo(".ty-line", { opacity: 0.2 }, { opacity: 1, stagger: 0.06, duration: 0.04 }, 0.2)
        .fromTo(".ty-total", { scale: 0.9 }, { scale: 1, duration: 0.05, ease: "back.out(3)" }, 0.66)
        // THANK YOU stamp slams on
        .fromTo(".ty-stamp", { scale: 3.2, rotate: -40, opacity: 0 }, { scale: 1, rotate: -14, opacity: 1, duration: 0.07, ease: "power4.in" }, 0.78)
        .fromTo(".ty-paper-wrap", { rotate: 0 }, { keyframes: { rotate: [-1.5, 1.2, -0.6, 0] }, duration: 0.06 }, 0.85)
        .fromTo(".ty-outro", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08, ease: "power2.out" }, 0.88)
        .to({}, { duration: 0.06 });
    },
    { scope: root },
  );

  const t = thankYou;
  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder text-ink">
      {/* giant echo THANK YOU rows sliding against each other */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-[2vh] opacity-[0.16]" aria-hidden>
        <div className="ty-row-a will-move whitespace-nowrap font-judge text-[24vw] md:text-[16vw]">Thank you · Thank you · Thank you ·</div>
        <div className="ty-row-b will-move whitespace-nowrap font-judge text-[24vw] text-royal md:text-[16vw]">Thank you · Thank you · Thank you ·</div>
      </div>

      <p className="ty-head absolute inset-x-0 top-[11vh] z-20 text-center text-[11px] font-semibold uppercase tracking-[0.25em] md:top-[10vh] md:text-sm">{t.kicker}</p>

      <div className="absolute left-1/2 top-[15vh] z-10 w-[88vw] max-w-[440px] -translate-x-1/2 md:top-[14vh] md:max-w-[540px]">
        {/* printer */}
        <div className="ty-printer relative z-20 mx-auto h-[60px] w-[108%] -translate-x-[3.7%] rounded-2xl border-[4px] border-ink bg-[linear-gradient(180deg,#3d8bff,#1f3cff)] shadow-[0_8px_0_#040a2c]">
          <span className="absolute left-4 top-1/2 h-3 w-3 -translate-y-1/2 animate-pulse rounded-full bg-[#5dff8a] shadow-[0_0_8px_#5dff8a]" />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 font-judge text-xs text-white md:text-sm">LOVE-O-MATIC</span>
          {/* paper slot */}
          <div className="absolute inset-x-[5%] -bottom-[4px] h-[10px] rounded-full bg-ink" />
        </div>

        {/* the receipt (masked so it appears to come out of the slot) */}
        <div className="relative -mt-[6px] h-[72vh] overflow-hidden px-[4%]">
          <div className="ty-paper-wrap origin-top">
            <div className="ty-paper will-move bg-white px-5 pb-8 pt-5 font-mono text-[11px] text-ink shadow-[0_14px_30px_-10px_rgba(4,10,44,0.45)] md:px-8 md:text-[14.5px]" style={{ clipPath: ZIGZAG }}>
              <p className="text-center font-judge text-[15px] md:text-lg">{t.store}</p>
              <p className="mt-1 text-center text-[10px] opacity-60 md:text-[11px]">{t.receiptNo}</p>
              <p className="my-3 overflow-hidden whitespace-nowrap opacity-40">- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</p>
              <ul className="space-y-2.5">
                {t.items.map((it) => (
                  <li key={it.label} className="ty-line flex items-end gap-2">
                    <span className="text-base leading-none md:text-lg">{it.icon}</span>
                    <span className="font-semibold">{it.label}</span>
                    <span className="mb-1 flex-1 border-b-2 border-dotted border-ink/30" />
                    <span className="whitespace-nowrap font-bold text-royal">{it.value}</span>
                  </li>
                ))}
              </ul>
              <p className="my-3 overflow-hidden whitespace-nowrap opacity-40">= = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =</p>
              <div className="ty-total flex items-end justify-between">
                <span className="font-judge text-lg md:text-xl">{t.total[0]}</span>
                <span className="font-judge text-2xl text-royal md:text-3xl">{t.total[1]}</span>
              </div>
              <p className="mt-3 text-center text-[10px] leading-snug opacity-70 md:text-[11px]">{t.due}</p>
              <p className="mt-3 text-center tracking-[0.3em] opacity-50">||| || ||| | |||| || |</p>

              {/* stamp */}
              <div className="ty-stamp pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 rounded-xl border-[5px] border-[#e0245e] px-4 py-1 text-center font-judge text-[11vw] leading-none text-[#e0245e] opacity-0 mix-blend-multiply md:text-[3.6vw]">
                {t.stamp}
                <span className="block text-[0.32em] tracking-[0.2em]">Chellakutty 💙</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="ty-outro absolute inset-x-0 bottom-[11vh] z-20 px-6 text-center font-judge text-[6vw] opacity-0 md:bottom-[9vh] md:text-[2.4vw]">
        <EchoText>{t.outro}</EchoText>
      </p>
    </section>
  );
}

/** hearts fly out of the stamp */
function hearts(host: HTMLElement) {
  const r = host.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height * 0.5;
  for (let i = 0; i < 36; i++) {
    const h = document.createElement("span");
    h.textContent = ["💙", "💛", "🩵", "✨"][i % 4];
    Object.assign(h.style, { position: "fixed", left: `${cx}px`, top: `${cy}px`, zIndex: "70", pointerEvents: "none", fontSize: `${16 + (i % 4) * 5}px` });
    document.body.appendChild(h);
    const a = gsap.utils.random(0, Math.PI * 2);
    const d = gsap.utils.random(120, 360);
    gsap.to(h, { x: Math.cos(a) * d, y: Math.sin(a) * d - 60, rotation: gsap.utils.random(-120, 120), opacity: 0, duration: 1.5, ease: "power3.out", onComplete: () => h.remove() });
  }
}
