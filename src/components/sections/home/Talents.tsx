"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import { TALENT_ART } from "./TalentArt";
import { talents } from "@/content/home";

const { items, finale } = talents;
const N = items.length;
const TILT = [-4, 3, -3, 4, -2, 3];

/**
 * "She can do it all". One pinned stage:
 *  · left: matvoyce "What he does" list; the current talent turns black + echo
 *  · right: talent cards swing in one by one; each card's illustration plays
 *    from the scroll position (--p / --j CSS vars, no React re-renders)
 *  · finale: the talent stickers fly into orbit around a gold medal
 */
export default function Talents() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const cards = gsap.utils.toArray<HTMLElement>(".tl-card", el);
      const lines = gsap.utils.toArray<HTMLElement>(".tl-line", el);
      const chips = gsap.utils.toArray<HTMLElement>(".tl-chip", el);
      const blob = el.querySelector<HTMLElement>(".tl-blob")!;
      const num = el.querySelector<HTMLElement>(".tl-num")!;
      let active = -1;
      let burst = false;

      const tl = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        scrollTrigger: { trigger: el, start: "top top", end: `+=${(N + 1.2) * 85}%`, scrub: 0.8, pin: true, anticipatePin: 1 },
        onUpdate: () => {
          const t = tl.progress() * tl.duration();
          // per-card illustration progress
          cards.forEach((c, i) => {
            const p = gsap.utils.clamp(0, 1, (t - (i - 0.3)) / 1);
            c.style.setProperty("--p", p.toFixed(3));
            c.style.setProperty("--j", Math.sin(Math.PI * p).toFixed(3));
          });
          const a = t >= N - 0.1 ? N : gsap.utils.clamp(0, N - 1, Math.round(t - 0.15));
          if (a !== active) {
            active = a;
            lines.forEach((l, i) => l.classList.toggle("tl-on", i === a));
            chips.forEach((c, i) => c.classList.toggle("tl-on", i === a));
            if (a < N) {
              num.textContent = String(a + 1).padStart(2, "0");
              gsap.to(blob, { backgroundColor: items[a].bg, scale: 1.08, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" });
            }
          }
          if (t > N + 0.25 && !burst) {
            burst = true;
            confetti(el);
          } else if (t < N) burst = false;
        },
      });

      // cards: in from the right (3D swing), out to the left
      cards.forEach((c, i) => {
        if (i > 0) tl.fromTo(c, { xPercent: 70, rotateY: -60, rotate: 12, opacity: 0 }, { xPercent: 0, rotateY: 0, rotate: TILT[i], opacity: 1, duration: 0.4 }, i - 0.35);
        else gsap.set(c, { rotate: TILT[0] });
        tl.to(c, { xPercent: -80, rotateY: 55, rotate: -14, opacity: 0, duration: 0.4 }, i + 0.6);
      });
      // finale: list + blob step back, medal + orbit come in
      tl.to(".tl-left, .tl-chips, .tl-numwrap", { opacity: 0, y: -30, duration: 0.3 }, N - 0.35)
        .to(blob, { scale: 1.6, backgroundColor: "#f5c56b", duration: 0.5 }, N - 0.4)
        .fromTo(".tl-medal", { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(1.8)" }, N - 0.2)
        .fromTo(".tl-orb", { x: (i) => (i % 2 ? 1 : -1) * window.innerWidth, y: (i) => (i < 3 ? -1 : 1) * window.innerHeight * 0.6, scale: 0.4 }, { x: 0, y: 0, scale: 1, duration: 0.6, stagger: 0.04, ease: "power3.out" }, N - 0.15)
        .fromTo(".tl-fin", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, stagger: 0.08 }, N + 0.05)
        .to({}, { duration: 0.4 });

      // orbit keeps spinning slowly once it's there
      gsap.to(".tl-orbit", { rotate: 360, duration: 24, repeat: -1, ease: "none" });
      gsap.to(".tl-orb-in", { rotate: -360, duration: 24, repeat: -1, ease: "none" });
      gsap.to(".tl-rays", { rotate: 360, duration: 30, repeat: -1, ease: "none" });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder text-ink">
      {/* colour blob behind the stage */}
      <div className="tl-blob absolute left-1/2 top-1/2 h-[80vw] w-[80vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-2xl md:left-[68%] md:h-[46vw] md:w-[46vw]" style={{ backgroundColor: items[0].bg }} />

      {/* header */}
      <div className="tl-numwrap absolute inset-x-0 top-[12vh] z-20 flex items-end justify-between px-[5vw] md:top-[11vh]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] md:text-sm">{talents.kicker}</p>
        <p className="font-judge text-[11vw] leading-none md:text-[4vw]">
          <span className="tl-num">01</span>
          <span className="text-royal">/{String(N).padStart(2, "0")}</span>
        </p>
      </div>

      {/* desktop: stacked list */}
      <ul className="tl-left absolute left-[5vw] top-1/2 z-10 hidden -translate-y-1/2 md:block">
        {items.map((t) => (
          <li key={t.key} className="tl-line font-judge-c text-[7.4vw] leading-[0.92] text-ink/10 transition-[color,transform,text-shadow] duration-500 [&.tl-on]:translate-x-[1vw] [&.tl-on]:text-ink [&.tl-on]:[text-shadow:0.035em_0.035em_0_#7cc4ff,0.07em_0.07em_0_#f5c56b]">
            {t.word}
          </li>
        ))}
      </ul>

      {/* phone: emoji progress chips */}
      <div className="tl-chips absolute inset-x-0 top-[21vh] z-20 flex justify-center gap-2 md:hidden">
        {items.map((t) => (
          <span key={t.key} className="tl-chip sticker h-10 w-10 bg-white text-lg opacity-50 transition-all duration-300 [&.tl-on]:scale-125 [&.tl-on]:bg-gold [&.tl-on]:opacity-100">
            {t.emoji}
          </span>
        ))}
      </div>

      {/* cards */}
      <div className="absolute left-1/2 top-[57%] z-10 h-[60vh] w-[82vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 [perspective:1200px] md:left-[68%] md:top-[56%] md:h-[66vh] md:w-[28vw] md:max-w-none">
        {items.map((t, i) => {
          const Art = TALENT_ART[t.key];
          return (
            <article
              key={t.key}
              className="tl-card will-move absolute inset-0 flex flex-col overflow-hidden rounded-[1.6rem] border-[5px] border-ink shadow-[12px_14px_0_rgba(4,10,44,0.25)]"
              style={{ background: t.bg, opacity: i === 0 ? 1 : 0, ["--p" as string]: 0, ["--j" as string]: 0 }}
            >
              <div className="flex items-center justify-between px-[6%] pt-[5%]">
                <span className="rounded-full border-2 border-ink bg-white px-3 py-1 font-judge text-[11px] md:text-xs">
                  {String(i + 1).padStart(2, "0")} · {t.word}
                </span>
                <span className="rounded-full border-2 border-ink bg-ink px-3 py-1 font-judge text-[11px] text-gold md:text-xs">{t.stat}</span>
              </div>
              <div className="relative mx-auto my-[2%] min-h-0 w-[78%] flex-1">
                <Art />
              </div>
              <div className="border-t-[4px] border-ink bg-white px-[6%] py-[5%]">
                <h3 className="font-judge text-[7.6vw] leading-[0.95] md:text-[2.3vw]">
                  <EchoText>{t.title}</EchoText>
                </h3>
                <p className="mt-2 font-funky text-[4.4vw] leading-snug text-royal md:text-[1.15vw]">{t.line}</p>
              </div>
            </article>
          );
        })}
      </div>

      {/* finale: medal + orbiting talent stickers */}
      <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
        <div className="relative -mt-[16vh] grid place-items-center md:-mt-[22vh]">
          <div className="tl-orbit absolute h-[86vw] w-[86vw] md:h-[34vw] md:w-[34vw]">
            {items.map((t, i) => {
              const a = (i / N) * Math.PI * 2 - Math.PI / 2;
              return (
                <span key={t.key} className="tl-orb absolute left-1/2 top-1/2" style={{ marginLeft: `${(Math.cos(a) * 50).toFixed(2)}%`, marginTop: `${(Math.sin(a) * 50).toFixed(2)}%` }}>
                  <span className="tl-orb-in sticker -ml-[7vw] -mt-[7vw] h-[14vw] w-[14vw] bg-white text-[7vw] md:-ml-[2.8vw] md:-mt-[2.8vw] md:h-[5.6vw] md:w-[5.6vw] md:text-[2.8vw]">{t.emoji}</span>
                </span>
              );
            })}
          </div>
          <div className="tl-medal relative grid h-[46vw] w-[46vw] place-items-center md:h-[17vw] md:w-[17vw]" style={{ transform: "scale(0)" }}>
            <div className="tl-rays absolute inset-[-18%]" style={{ background: "repeating-conic-gradient(#f5c56b 0 10deg, transparent 10deg 20deg)", borderRadius: "50%", opacity: 0.6 }} />
            <div className="absolute -bottom-[34%] left-1/2 flex -translate-x-1/2 gap-[6%]">
              <span className="h-[14vw] w-[7vw] -rotate-12 border-[3px] border-ink bg-royal md:h-[5vw] md:w-[2.4vw]" style={{ clipPath: "polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)" }} />
              <span className="h-[14vw] w-[7vw] rotate-12 border-[3px] border-ink bg-royal md:h-[5vw] md:w-[2.4vw]" style={{ clipPath: "polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)" }} />
            </div>
            <div className="relative grid h-full w-full place-items-center rounded-full border-[6px] border-ink bg-[radial-gradient(circle_at_35%_30%,#fff1c4,#f5c56b_55%,#c8902a)] text-center shadow-[0_10px_0_#040a2c]">
              <p className="font-judge text-[6.4vw] leading-[0.9] text-ink md:text-[2.3vw]">
                {finale.medal.map((m) => (
                  <span key={m} className="block">
                    {m}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[6vh] px-[4vw] text-center md:bottom-[5vh]">
          <p className="tl-fin text-xs font-semibold uppercase tracking-[0.2em] opacity-0 md:text-sm">{finale.small}</p>
          <h2 className="tl-fin mt-2 font-judge text-[12vw] leading-[0.9] opacity-0 md:text-[6vw]">
            <EchoText>{`${finale.big.join(" ")},`}</EchoText>
          </h2>
          <p className="tl-fin font-funky text-[10vw] leading-none text-royal opacity-0 md:text-[4.4vw]">{finale.name} 💙</p>
        </div>
      </div>
    </section>
  );
}

/** gold + blue confetti from the medal */
function confetti(host: HTMLElement) {
  const r = host.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height * 0.45;
  for (let i = 0; i < 70; i++) {
    const c = document.createElement("span");
    Object.assign(c.style, {
      position: "fixed",
      left: `${cx}px`,
      top: `${cy}px`,
      width: `${6 + (i % 4) * 2}px`,
      height: `${10 + (i % 3) * 4}px`,
      borderRadius: "2px",
      background: ["#f5c56b", "#1f3cff", "#ff8fb8", "#7cc4ff", "#ffe6ad"][i % 5],
      zIndex: "70",
      pointerEvents: "none",
    });
    document.body.appendChild(c);
    const a = gsap.utils.random(0, Math.PI * 2);
    const d = gsap.utils.random(140, Math.max(window.innerWidth, window.innerHeight) * 0.55);
    gsap
      .timeline({ onComplete: () => c.remove() })
      .to(c, { x: Math.cos(a) * d, y: Math.sin(a) * d - 80, rotation: gsap.utils.random(-400, 400), duration: 0.9, ease: "power3.out" })
      .to(c, { y: "+=300", opacity: 0, duration: 1.3, ease: "power1.in" });
  }
}
