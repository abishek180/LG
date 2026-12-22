"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import SliceText from "@/components/mv/SliceText";
import { photos, photoStack } from "@/content/us";

// where each polaroid lands (desktop / phone), in % of the stage
const SPOTS = [
  { x: -30, y: -6, r: -9, mx: -17, my: -23, mr: -8 },
  { x: -10, y: 8, r: 6, mx: 17, my: -15, mr: 7 },
  { x: 12, y: -8, r: -4, mx: -15, my: 1, mr: -5 },
  { x: 31, y: 6, r: 9, mx: 16, my: 9, mr: 8 },
];

/**
 * "Proof we met": as she scrolls, our real photos are dealt one by one onto
 * the table as tilted polaroids (pinned, scrubbed), then the title stamps on.
 */
export default function PhotoStack() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const phone = window.innerWidth < 768;
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=220%", scrub: 1, pin: true, anticipatePin: 1 } });
      gsap.utils.toArray<HTMLElement>(".ps-card").forEach((c, i) => {
        const s = SPOTS[i % SPOTS.length];
        tl.fromTo(
          c,
          { xPercent: -50, yPercent: -50, x: 0, y: () => window.innerHeight, rotate: 40 * (i % 2 ? 1 : -1), scale: 1.3 },
          {
            x: () => (window.innerWidth * (phone ? s.mx : s.x)) / 100,
            y: () => (window.innerHeight * (phone ? s.my : s.y)) / 100,
            rotate: phone ? s.mr : s.r,
            scale: 1,
            ease: "power3.out",
            duration: 1,
          },
          i * 0.8,
        );
      });
      tl.fromTo(".ps-title .slice-band", { xPercent: (i) => [-40, 34, -22][i % 3], opacity: 0 }, { xPercent: 0, opacity: 1, stagger: 0.1, duration: 0.8 }, ">-0.2");
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder text-ink">
      <p className="absolute inset-x-0 top-[13vh] z-30 text-center text-[11px] font-semibold uppercase tracking-[0.2em] md:top-[11vh] md:text-sm">{photoStack.kicker}</p>
      {photos.map((p) => (
        <figure key={p.src} className="ps-card will-move absolute left-1/2 top-1/2 z-10 w-[40vw] rounded-[0.6rem] border-[3px] border-ink bg-white p-[2.4%] pb-0 shadow-[10px_12px_0_rgba(4,10,44,0.22)] md:w-[19vw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" decoding="async" src={p.src} alt={p.caption} className="aspect-[4/5] w-full rounded-[0.3rem] object-cover" style={{ objectPosition: p.pos }} />
          <figcaption className="py-[5%] text-center font-funky text-[3vw] leading-tight md:text-[1.15vw]">{p.caption}</figcaption>
          <span className="sticker absolute -right-[6%] -top-[6%] h-[22%] w-auto aspect-square bg-gold text-[6vw] md:text-[2vw]">{p.sticker}</span>
        </figure>
      ))}
      <h2 className="ps-title pointer-events-none absolute inset-x-0 bottom-[9vh] z-20 text-center font-judge text-[13vw] leading-none md:bottom-[6vh] md:text-[10vw]">
        <SliceText>
          <EchoText>{photoStack.title.join(" ")}</EchoText>
        </SliceText>
      </h2>
    </section>
  );
}
