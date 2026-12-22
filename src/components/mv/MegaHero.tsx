"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import EchoText from "./EchoText";
import SliceText from "./SliceText";
import { whenRevealed } from "@/lib/loading";
import { useInView } from "@/lib/useInView";
import { ordinal, useYearsTogether } from "@/lib/anniversary";

type Sticker = { e: string; bg: string; className: string };

type Props = {
  words: [string, string];
  left: string[];
  right: string[];
  /** little cards that cycle inside the tilted frame */
  cards: ReactNode[];
  /** what the frame shows once it has grown to full screen */
  frame: ReactNode;
  stickers?: Sticker[];
};

/**
 * matvoyce hero: two giant italic words with a tilted card sandwiched between
 * them. On scroll the words fly apart and the card grows into a full-screen
 * frame. Moving the mouse tilts the card and flips through its contents.
 */
/** font size (vw) that lets a word of this length fill ~92% of the width (capped) */
const fit = (word: string) => `${Math.min(19, 92 / (Math.max(1, word.length) * 0.95)).toFixed(2)}vw`;

export default function MegaHero({ words, left, right, cards, frame, stickers = [] }: Props) {
  const root = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const inView = useInView(root, "0px");
  const years = useYearsTogether();
  const fill = (s: string) => s.replace("{years}", String(years)).replace("{ordinal}", ordinal(years));

  // cards flip by themselves…
  useEffect(() => {
    if (!inView) return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % cards.length), 1500);
    return () => clearInterval(t);
  }, [cards.length, inView]);

  // …with a little pop each time
  useEffect(() => {
    gsap.fromTo(root.current!.querySelector(".mh-cards"), { scale: 0.92 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  }, [idx]);

  useGSAP(
    () => {
      gsap.set(".mh-card", { xPercent: -50, yPercent: -50, rotate: -7, transformPerspective: 900 });

      // ── Entrance (after the preloader / page transition) ──
      const intro = gsap
        .timeline({ paused: true })
        // titles arrive sliced & scrambled, then lock together
        .fromTo(".mh-a .slice-band", { xPercent: (i) => [-42, 36, -24][i % 3], skewX: (i) => [-16, 12, -8][i % 3], opacity: 0 }, { xPercent: 0, skewX: 0, opacity: 1, stagger: 0.07, duration: 1, ease: "expo.out" })
        .fromTo(".mh-b .slice-band", { xPercent: (i) => [38, -30, 22][i % 3], skewX: (i) => [14, -10, 8][i % 3], opacity: 0 }, { xPercent: 0, skewX: 0, opacity: 1, stagger: 0.07, duration: 1, ease: "expo.out" }, 0.12)
        .fromTo(".mh-card", { scale: 0 }, { scale: 1, duration: 1, ease: "back.out(1.6)" }, 0.25)
        .fromTo(".mh-side p", { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.6 }, 0.5)
        .fromTo(".mh-sticker", { scale: 0, rotate: -80 }, { scale: 1, rotate: (i) => [-10, 12, -6, 8][i % 4], stagger: 0.1, duration: 0.8, ease: "elastic.out(1, 0.5)" }, 0.7);
      const off = whenRevealed(() => intro.play());

      // ── Scroll: words split, card becomes the frame ──
      gsap
        .timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=150%", scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
        })
        .to(".mh-a", { x: () => -window.innerWidth * 0.9, skewX: 14, ease: "none" }, 0)
        .to(".mh-b", { x: () => window.innerWidth * 0.9, skewX: -14, ease: "none" }, 0)
        .to(".mh-side", { opacity: 0, y: -24, ease: "none", duration: 0.25 }, 0)
        .to(".mh-sticker", { scale: 0, rotate: 90, stagger: 0.03, duration: 0.2, ease: "none" }, 0)
        .to(".mh-card", { width: () => window.innerWidth * 0.94, height: () => window.innerHeight * 0.84, rotate: -1.5, ease: "power2.inOut" }, 0)
        .to(".mh-cards", { opacity: 0, duration: 0.25, ease: "none" }, 0.25)
        .fromTo(".mh-frame", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, 0.3)
        .fromTo(".mh-frame-in", { scale: 0.75, y: 50 }, { scale: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.35);

      // ── Mouse: tilt the card toward the pointer, flip cards as it travels ──
      const el = root.current!;
      const rx = gsap.quickTo(".mh-card", "rotationY", { duration: 0.6, ease: "power3" });
      const ry = gsap.quickTo(".mh-card", "rotationX", { duration: 0.6, ease: "power3" });
      let travelled = 0;
      let lx = 0;
      let ly = 0;
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        rx(((e.clientX - r.left) / r.width - 0.5) * 24);
        ry(-((e.clientY - r.top) / r.height - 0.5) * 18);
        travelled += Math.hypot(e.clientX - lx, e.clientY - ly);
        lx = e.clientX;
        ly = e.clientY;
        if (travelled > 220) {
          travelled = 0;
          setIdx((i) => (i + 1) % cards.length);
        }
      };
      el.addEventListener("pointermove", move);
      return () => {
        off();
        el.removeEventListener("pointermove", move);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-powder text-ink">
      {/* corner copy, like a poster's small print */}
      <div className="mh-side absolute inset-x-0 top-0 z-40 flex justify-between px-[4vw] pt-[17vw] text-[11px] font-semibold uppercase leading-snug tracking-[0.18em] md:pt-24 md:text-sm">
        <div>
          {left.map((l) => (
            <p key={l}>{fill(l)}</p>
          ))}
        </div>
        <div className="hidden text-right sm:block">
          {right.map((l) => (
            <p key={l}>{fill(l)}</p>
          ))}
        </div>
      </div>

      <div className="absolute inset-0 flex flex-col justify-center gap-[2vh] md:gap-0">
        <div className="mh-a will-move relative z-10 whitespace-nowrap pl-[3vw]" style={{ fontSize: fit(fill(words[0])) }}>
          <div className="px-[0.08em] pb-[0.14em]">
            <div className="font-judge">
              <SliceText>
                <EchoText>{fill(words[0])}</EchoText>
              </SliceText>
            </div>
          </div>
        </div>
        <div className="mh-b will-move relative z-30 self-end whitespace-nowrap pr-[3vw] text-right" style={{ fontSize: fit(fill(words[1])) }}>
          <div className="px-[0.08em] pb-[0.14em]">
            <div className="font-judge">
              <SliceText>
                <EchoText>{fill(words[1])}</EchoText>
              </SliceText>
            </div>
          </div>
        </div>
      </div>

      {/* the sandwiched card */}
      <div className="absolute left-1/2 top-1/2 z-20 h-0 w-0">
        <div className="mh-card absolute left-0 top-0 h-[44vw] w-[35vw] overflow-hidden rounded-[1.2rem] border-[5px] border-ink bg-ink shadow-[12px_14px_0_rgba(4,10,44,0.18)] md:h-[26vw] md:w-[20vw] md:rounded-[1.6rem]">
          <div className="mh-tilt absolute inset-0">
            <div className="mh-cards absolute inset-0">
              {cards.map((c, i) => (
                <div key={i} className="absolute inset-0" style={{ visibility: i === idx ? "visible" : "hidden" }}>
                  {c}
                </div>
              ))}
            </div>
            <div className="mh-frame absolute inset-0 opacity-0">
              <div className="mh-frame-in h-full w-full">{frame}</div>
            </div>
          </div>
        </div>
      </div>

      {stickers.map((s, i) => (
        <span key={i} className={`mh-sticker sticker absolute z-40 ${s.className}`} style={{ background: s.bg }} aria-hidden>
          {fill(s.e)}
        </span>
      ))}
    </section>
  );
}
