"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { reasons } from "@/content/love";

const cardStyles = [
  "bg-royal text-white",
  "bg-ice text-ink",
  "bg-sky text-ink",
  "bg-white text-ink",
];

/** Blue paint drips hanging off the headline (image 2) */
function Drips() {
  const drips = [
    { x: 6, h: 60, w: 18 }, { x: 14, h: 120, w: 26 }, { x: 23, h: 40, w: 14 }, { x: 31, h: 170, w: 30 },
    { x: 42, h: 80, w: 20 }, { x: 51, h: 140, w: 24 }, { x: 60, h: 55, w: 16 }, { x: 68, h: 190, w: 32 },
    { x: 78, h: 90, w: 22 }, { x: 87, h: 130, w: 26 }, { x: 94, h: 50, w: 14 },
  ];
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-full h-[22vw] w-full" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden>
      <rect x="0" y="0" width="1000" height="10" fill="#1f3cff" />
      {drips.map((d, i) => (
        <g key={i} className="drip" style={{ transformOrigin: `${d.x * 10}px 0px` }}>
          <rect x={d.x * 10 - d.w / 2} y="0" width={d.w} height={d.h} rx={d.w / 2} fill="#1f3cff" />
          <circle cx={d.x * 10} cy={d.h} r={d.w * 0.62} fill="#1f3cff" />
        </g>
      ))}
    </svg>
  );
}

export default function Reasons() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Headline reveal + drips run down
      gsap.timeline({ scrollTrigger: { trigger: ".why-head", start: "top 80%", end: "bottom 30%", scrub: 1 } })
        .from(".why-line", { yPercent: 100, stagger: 0.15, ease: "power3.out" })
        .from(".drip", { scaleY: 0, stagger: { each: 0.05, from: "random" }, ease: "power2.out" }, 0.2)
        .from(".why-sticker", { scale: 0, rotate: -40, ease: "back.out(2)" }, 0.5);

      // Cylinder: radius from card width
      const tilt = root.current!.querySelector<HTMLElement>(".ring-tilt")!;
      const card = tilt.querySelector<HTMLElement>(".r-card")!;
      const setRadius = () => {
        const r = (card.offsetWidth * 1.12 * reasons.length) / (2 * Math.PI);
        tilt.style.setProperty("--r", `${r}px`);
      };
      setRadius();
      window.addEventListener("resize", setRadius);

      const step = 360 / reasons.length;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".ring-stage", start: "top top", end: `+=${reasons.length * 55}%`, scrub: 1, pin: true, anticipatePin: 1 },
      });
      tl.fromTo(".ring", { rotateY: 0 }, { rotateY: -step * (reasons.length - 1), ease: "none" }, 0)
        .fromTo(".obs-marq", { xPercent: 0 }, { xPercent: -50, ease: "none" }, 0)
        .fromTo(".r-count", { innerText: 1 }, { innerText: reasons.length, snap: { innerText: 1 }, ease: "none" }, 0);

      return () => window.removeEventListener("resize", setRadius);
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative w-full bg-powder text-ink">
      {/* Poster headline */}
      <div className="why-head relative px-[4vw] pt-[16vh] pb-[26vw]">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.4em] text-royal md:text-sm">Chapter 02 · The evidence</p>
        <h2 className="relative font-mega uppercase leading-[0.82]">
          <span className="block overflow-hidden"><span className="why-line block text-[21vw] text-ink">Why I&apos;m</span></span>
          <span className="relative block overflow-hidden">
            <span className="why-line block text-[21vw] text-royal">Obsessed</span>
          </span>
          <Drips />
          <span className="why-sticker absolute right-[2vw] top-[4vw] rotate-12 rounded-full bg-sky px-5 py-3 font-funky text-[3.4vw] text-ink shadow-xl md:text-[1.8vw]">
            8 reasons. <br /> (there are millions)
          </span>
        </h2>
      </div>

      {/* Pinned 3D ribbon */}
      <div className="ring-stage relative h-svh w-full overflow-hidden bg-ink">
        <div className="pointer-events-none absolute inset-0 flex items-center">
          <div className="obs-marq will-move whitespace-nowrap font-mega text-[24vw] uppercase leading-none text-outline text-royal/40">
            Obsessed ✦ Obsessed ✦ Obsessed ✦ Obsessed ✦
          </div>
        </div>

        <div className="absolute inset-x-0 top-[7vh] z-10 flex items-baseline justify-between px-[4vw] text-powder">
          <span className="text-xs uppercase tracking-[0.35em] text-sky md:text-sm">Reason</span>
          <span className="font-mega text-[10vw] leading-none md:text-[5vw]">
            <span className="r-count">1</span>
            <span className="text-royal">/{reasons.length}</span>
          </span>
        </div>

        <div className="absolute inset-0 grid place-items-center [perspective:1800px]">
          {/* Tilt wrapper pushes the ring back by its radius so the front card sits at z=0 */}
          <div className="ring-tilt relative h-[52vh] w-[72vw] transform-3d md:w-[30vw]" style={{ transform: "translateZ(calc(var(--r, 500px) * -1)) rotateX(-6deg)" }}>
          <div className="ring will-move absolute inset-0 transform-3d">
            {reasons.map((r, i) => (
              <article
                key={r.n}
                className={`r-card absolute inset-0 flex flex-col justify-between rounded-[28px] p-6 [backface-visibility:hidden] md:p-8 ${cardStyles[i % cardStyles.length]}`}
                style={{
                  transform: `rotateY(${(360 / reasons.length) * i}deg) translateZ(var(--r, 500px)) rotateZ(${i % 2 ? 2 : -2}deg)`,
                  boxShadow: "0 24px 40px -24px rgba(31,60,255,0.6)",
                }}
              >
                <div className="flex items-start justify-between">
                  <span className="font-mega text-[18vw] leading-[0.8] opacity-90 md:text-[8vw]">{r.n}</span>
                  <span className="text-3xl">💙</span>
                </div>
                <div>
                  <h3 className="mb-3 font-funky text-[7vw] leading-[1.05] md:text-[2.3vw]">{r.title}</h3>
                  <p className="text-base leading-relaxed opacity-80 md:text-lg">{r.body}</p>
                </div>
              </article>
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
