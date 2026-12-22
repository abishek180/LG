"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "@/components/mv/EchoText";
import { useInView } from "@/lib/useInView";
import { littleThings } from "@/content/us";

type Thing = { id: string; name: string; cards: string[]; bg: string; ink: string; stat?: string; teaser?: string; photo?: string };

/**
 * "OUR LITTLE THINGS": a featured-work title with TV + GO! stickers, then the
 * five experiences slide past as giant names, each with a flipping card and
 * floating mini stickers. Each stop is a little note for her to read.
 */
export default function LittleThings({ items = littleThings, kicker = "Our best bits", title = ["Our little", "things"] }: { items?: Thing[]; kicker?: string; title?: [string, string] }) {
  const root = useRef<HTMLElement>(null);
  const [tick, setTick] = useState(0);
  const inView = useInView(root);

  useEffect(() => {
    if (!inView) return;
    const t = window.setInterval(() => setTick((n) => n + 1), 700);
    return () => clearInterval(t);
  }, [inView]);

  useGSAP(
    () => {
      // title: echo text + stickers slam in
      gsap
        .timeline({ scrollTrigger: { trigger: ".lt-title", start: "top 75%" } })
        .fromTo(".lt-title .slice-in", { xPercent: (i) => (i ? 30 : -30), opacity: 0, skewX: -12 }, { xPercent: 0, opacity: 1, skewX: 0, duration: 0.9, ease: "expo.out", stagger: 0.1 })
        .fromTo(".lt-tv", { scale: 0, rotate: -60 }, { scale: 1, rotate: -8, duration: 0.8, ease: "elastic.out(1, 0.5)" }, 0.3)
        .fromTo(".lt-go", { scale: 0, rotate: 60 }, { scale: 1, rotate: 10, duration: 0.8, ease: "elastic.out(1, 0.5)" }, 0.45);

      // horizontal ride through the five things
      const track = root.current!.querySelector<HTMLElement>(".lt-track")!;
      const dist = () => track.scrollWidth - window.innerWidth * 0.6;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".lt-pin", start: "top top", end: () => `+=${dist()}`, scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
      });
      tl.fromTo(track, { x: () => window.innerWidth * 0.45 }, { x: () => -dist() + window.innerWidth * 0.45, ease: "none" });
      // mini stickers drift at their own speeds (parallax)
      gsap.utils.toArray<HTMLElement>(".lt-mini").forEach((m, i) => {
        tl.fromTo(m, { y: 0 }, { y: (i % 2 ? -1 : 1) * (60 + (i % 3) * 40), ease: "none" }, 0);
      });
    },
    { scope: root },
  );


  return (
    <section ref={root} className="relative w-full bg-powder text-ink">
      <div className="lt-title relative px-[4vw] pb-[6vh] pt-[16vh] text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] md:text-sm">{kicker}</p>
        <h2 className="relative mt-3 inline-block font-judge text-[15vw] leading-[0.82] md:text-[9vw]">
          <span className="slice-in block">
            <EchoText>{title[0]}</EchoText>
          </span>
          <span className="slice-in block">
            <EchoText>{title[1]}</EchoText>
          </span>
          <span className="lt-tv sticker absolute -left-[3vw] -bottom-[8vw] h-[14vw] w-[14vw] rounded-[1.2rem] bg-royal text-[9vw] md:-left-[6vw] md:bottom-[2%] md:h-[8vw] md:w-[8vw] md:text-[4.4vw]">📺</span>
          <span className="lt-go absolute -right-[2vw] -bottom-[9vw] rounded-2xl border-4 border-ink bg-gold px-[1.2vw] font-judge text-[9vw] text-ink shadow-[0_6px_0_#040a2c] md:-right-[7vw] md:bottom-[4%] md:text-[4.4vw]">GO!</span>
        </h2>
      </div>

      <div className="lt-pin relative h-svh w-full overflow-hidden">
        <div className="lt-track will-move absolute top-1/2 flex -translate-y-1/2 items-center gap-[62vw] md:gap-[34vw]">
          {items.map((t, i) => (
            <div key={t.id} className="group relative shrink-0 text-left">
              {/* a little love note to read: big word + one sentence */}
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/60 md:text-sm">
                0{i + 1} · {t.name}
              </span>
              <span className="relative z-10 mt-2 block whitespace-nowrap font-judge text-[22vw] leading-[0.85] md:text-[14vw]">
                <EchoText>{t.stat ?? t.name}</EchoText>
              </span>
              {t.teaser && <span className="relative z-10 mt-4 block max-w-[56vw] font-funky text-[6.4vw] leading-snug text-royal md:max-w-[30vw] md:text-[2.3vw]">{t.teaser}</span>}

              {/* sticker collage card: one sticker flips each beat */}
              <span
                className="absolute -right-[40vw] top-1/2 z-0 grid aspect-[4/5] w-[34vw] -translate-y-1/2 rotate-[5deg] grid-cols-2 gap-[6%] rounded-2xl border-4 border-ink p-[9%] shadow-[8px_10px_0_rgba(4,10,44,0.25)] transition-transform duration-500 group-hover:rotate-[-3deg] group-hover:scale-105 md:-right-[20vw] md:w-[17vw]"
                style={{ background: t.bg }}
              >
                {t.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img loading="lazy" decoding="async" src={t.photo} alt="" className="col-span-2 row-span-2 h-full w-full rounded-xl border-[3px] border-white object-cover" />
                ) : t.cards.map((c, k) => (
                  <span
                    key={k}
                    className="sticker h-full w-full rounded-xl bg-white/90 text-[7vw] transition-transform duration-500 md:text-[3.2vw]"
                    style={{ rotate: `${(tick + k + i) % 4 === 0 ? 12 : k % 2 ? -6 : 6}deg`, scale: (tick + k + i) % 4 === 0 ? "1.12" : "1" }}
                  >
                    {c}
                  </span>
                ))}
              </span>
              <span className="lt-mini sticker absolute -bottom-[12vh] left-[8%] h-[11vw] w-[11vw] rounded-xl text-[5vw] md:h-[4.5vw] md:w-[4.5vw] md:text-[2.2vw]" style={{ background: t.bg }}>
                {t.cards[(tick + i + 1) % t.cards.length]}
              </span>
              <span className="lt-mini sticker absolute -top-[10vh] left-[45%] h-[8vw] w-[8vw] rounded-xl text-[4vw] md:h-[3.4vw] md:w-[3.4vw] md:text-[1.7vw]" style={{ background: t.bg }}>
                {t.cards[(tick + i + 2) % t.cards.length]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
