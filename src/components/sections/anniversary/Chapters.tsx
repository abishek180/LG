"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { anniversary } from "@/content/love";
import { useYearsTogether } from "@/lib/anniversary";

const tints = [
  "from-[#1f3cff] to-[#0a1a5c]",
  "from-[#3d8bff] to-[#1f3cff]",
  "from-[#7cc4ff] to-[#3d6bff]",
  "from-[#a9b4ff] to-[#4f6bff]",
];

/** 🗓️ One flip card per year together, scrolled sideways. */
export default function Chapters() {
  const root = useRef<HTMLElement>(null);
  const years = useYearsTogether();
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  useGSAP(
    () => {
      const track = root.current!.querySelector<HTMLElement>(".ch-track")!;
      const dist = () => track.scrollWidth - window.innerWidth;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${dist()}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to(track, { x: () => -dist(), ease: "none" }, 0).fromTo(".ch-progress", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
      gsap.from(".ch-card", { y: 80, opacity: 0, rotate: (i) => (i % 2 ? 6 : -6), stagger: 0.08, duration: 0.9, ease: "back.out(1.4)", scrollTrigger: { trigger: root.current, start: "top 60%" } });
    },
    { scope: root },
  );

  const flip = (i: number) => setFlipped((f) => ({ ...f, [i]: !f[i] }));

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder text-ink">
      <div className="absolute inset-x-0 top-[9vh] z-10 flex flex-col gap-2 px-[4vw] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-royal md:text-sm">Our story so far</p>
          <h2 className="font-mega text-[13vw] uppercase leading-[0.85] md:text-[6.5vw]">
            {years} years, <span className="text-royal">{years} chapters</span>
          </h2>
        </div>
        <p className="text-sm text-ink/60 md:text-base">Tap a card to open the chapter 👆</p>
      </div>

      <div className="ch-track will-move absolute bottom-[10vh] left-0 flex h-[52vh] items-center gap-[4vw] pl-[4vw] pr-[20vw] md:gap-[2.5vw]">
        {anniversary.chapters.map((c, i) => (
          <button
            key={c.year}
            onClick={() => flip(i)}
            aria-label={`${c.year}: ${c.title}`}
            className="ch-card group h-full w-[72vw] shrink-0 [perspective:1400px] md:w-[26vw]"
          >
            <div className={`relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] ${flipped[i] ? "[transform:rotateY(180deg)]" : "group-hover:[transform:rotateY(8deg)]"}`}>
              {/* front */}
              <div className={`absolute inset-0 flex flex-col justify-between rounded-[32px] bg-gradient-to-br ${tints[i % tints.length]} p-6 text-left text-white shadow-[0_30px_60px_-30px_rgba(31,60,255,0.8)] [backface-visibility:hidden] md:p-8`}>
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.3em] text-white/70">Chapter {i + 1}</span>
                  <span className="text-4xl md:text-5xl">{c.emoji}</span>
                </div>
                <div>
                  <p className="font-mega text-[22vw] leading-[0.8] md:text-[8vw]">{c.year}</p>
                  <p className="mt-2 font-funky text-[6vw] leading-tight md:text-[2vw]">{c.title}</p>
                  <p className="mt-3 text-sm text-white/70">Tap to open ✨</p>
                </div>
              </div>
              {/* back */}
              <div className="absolute inset-0 flex flex-col justify-between rounded-[32px] bg-white p-6 text-left text-ink shadow-[0_30px_60px_-30px_rgba(31,60,255,0.6)] [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-mega text-4xl text-royal md:text-5xl">{c.year}</span>
                  <span className="text-3xl">{c.emoji}</span>
                </div>
                <p className="font-funky text-[6.5vw] leading-snug md:text-[1.9vw]">{c.body}</p>
                <span className="text-xs uppercase tracking-[0.3em] text-ink/40">Chapter {i + 1} of {anniversary.chapters.length}</span>
              </div>
            </div>
          </button>
        ))}
        {/* "to be continued" card */}
        <div className="ch-card flex h-full w-[72vw] shrink-0 flex-col items-center justify-center rounded-[32px] border-2 border-dashed border-royal/40 p-8 text-center md:w-[26vw]">
          <p className="gold-shine font-mega text-[14vw] leading-none md:text-[5vw]">{Number(anniversary.chapters.at(-1)?.year ?? 2025) + 1} →</p>
          <p className="mt-3 font-funky text-2xl text-ink md:text-3xl">To be continued… forever.</p>
        </div>
      </div>

      {/* progress */}
      <div className="absolute inset-x-[4vw] bottom-[5vh] h-1 overflow-hidden rounded-full bg-ink/10">
        <div className="ch-progress h-full origin-left rounded-full bg-royal" />
      </div>
    </section>
  );
}
