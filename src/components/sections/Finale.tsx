"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { her } from "@/content/love";

const NO_TAUNTS = ["No", "Are you sure?", "Really sure??", "Think again 🥺", "Wrong button", "I'll cry 😭", "Nope, not allowed", "Just press Yes 💙"];

export default function Finale() {
  const root = useRef<HTMLElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const [said, setSaid] = useState(false);
  const [dodges, setDodges] = useState(0);

  useGSAP(
    () => {
      gsap.from(".fin-q span", {
        yPercent: 110,
        stagger: 0.08,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 60%" },
      });
      gsap.fromTo(".fin-bg", { xPercent: 0 }, { xPercent: -50, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } });
    },
    { scope: root },
  );

  const flee = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const btn = noRef.current!;
    const box = root.current!.getBoundingClientRect();
    gsap.to(btn, {
      x: gsap.utils.random(-box.width * 0.35, box.width * 0.35),
      y: gsap.utils.random(-box.height * 0.25, box.height * 0.15),
      rotate: gsap.utils.random(-25, 25),
      scale: Math.max(0.5, 1 - dodges * 0.06),
      duration: 0.35,
      ease: "back.out(2)",
    });
    setDodges((d) => d + 1);
  };

  const yes = () => {
    setSaid(true);
    // Heart confetti
    const W = window.innerWidth, H = window.innerHeight;
    const count = window.innerWidth < 768 ? 55 : 110;
    for (let i = 0; i < count; i++) {
      const h = document.createElement("span");
      h.textContent = ["💙", "🩵", "💎", "✨", "💍"][i % 5];
      Object.assign(h.style, { position: "fixed", left: `${W / 2}px`, top: `${H * 0.6}px`, zIndex: "75", pointerEvents: "none", fontSize: `${16 + Math.random() * 26}px` });
      document.body.appendChild(h);
      const angle = -Math.PI / 2 + gsap.utils.random(-1.2, 1.2);
      const power = gsap.utils.random(H * 0.4, H * 0.9);
      gsap.timeline({ onComplete: () => h.remove() })
        .to(h, { x: Math.cos(angle) * power, y: Math.sin(angle) * power, rotation: gsap.utils.random(-180, 180), duration: 1, ease: "power3.out" })
        .to(h, { y: `+=${H}`, opacity: 0, duration: gsap.utils.random(1.6, 2.6), ease: "power1.in" });
    }
    gsap.fromTo(".fin-yes", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: "elastic.out(1, 0.5)", delay: 0.1 });
  };

  return (
    <section ref={root} className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-ink px-[4vw] py-[14vh] text-center">
      <div className="pointer-events-none absolute inset-0 flex items-center">
        <div className="fin-bg no-echo will-move whitespace-nowrap font-mega text-[30vw] uppercase leading-none text-navy">
          Forever ✦ Forever ✦ Forever ✦ Forever ✦
        </div>
      </div>

      {!said ? (
        <div className="relative z-10 flex flex-col items-center gap-[6vh]">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-sky md:text-sm">Last question. The real one.</p>
          <h2 className="fin-q font-funky text-[12vw] leading-[1] text-powder md:text-[6.5vw]">
            {["Will you be", "mine forever?"].map((l) => (
              <span key={l} className="block overflow-hidden">
                <span className="block">{l}</span>
              </span>
            ))}
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={yes}
              className="rounded-full bg-royal font-bold text-white shadow-[0_20px_60px_-10px_#1f3cff] transition hover:scale-110"
              style={{ padding: `${16 + dodges * 3}px ${36 + dodges * 8}px`, fontSize: `${18 + dodges * 2}px` }}
            >
              Yes 💙
            </button>
            <button ref={noRef} onPointerEnter={flee} onPointerDown={flee} onClick={flee} className="rounded-full border border-white/30 px-7 py-4 text-lg text-white/70">
              {NO_TAUNTS[Math.min(dodges, NO_TAUNTS.length - 1)]}
            </button>
          </div>
        </div>
      ) : (
        <div className="fin-yes relative z-10 flex flex-col items-center gap-6">
          <p className="font-funky text-[8vw] text-sky md:text-[4vw]">I knew it.</p>
          <h2 className="font-mega text-[17vw] uppercase leading-[0.85] text-white md:text-[11vw]">
            I love you,
            <br />
            <span className="text-royal">Chellakutty</span>
          </h2>
          <p className="max-w-lg text-lg text-ice/80 md:text-xl">Now close this website and come hug me. Right now. That&apos;s an order, Boobie. 🏃‍♀️💨</p>
          <button onClick={() => window.__lenis?.scrollTo(0, { duration: 3 })} className="glass mt-4 rounded-full px-7 py-3.5 font-semibold text-white">
            Read it all again ↑
          </button>
        </div>
      )}

      <p className="absolute inset-x-0 bottom-6 text-center text-xs text-ice/40">Made with 💙 and way too much code, only for {her.name}.</p>
    </section>
  );
}
