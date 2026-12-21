"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoveProgress } from "@/context/LoveProgress";
import { HeartIcon } from "@/components/ui/HeartHUD";

type Props = {
  id: string;
  piece: number; // 0, 1, 2
  chapter: string;
  title: string;
  subtitle: string;
  theme?: "light" | "dark";
  children: React.ReactNode;
};

/** Shared frame for the mini games: heading + "heart piece unlocked" moment. */
export default function GameShell({ id, piece, chapter, title, subtitle, theme = "dark", children }: Props) {
  const root = useRef<HTMLElement>(null);
  const { pieces } = useLoveProgress();
  const won = pieces[piece];
  const first = useRef(true);

  useGSAP(
    () => {
      gsap.from(".gs-reveal", {
        y: 60,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    },
    { scope: root },
  );

  // Celebrate when this piece is won (not on restore from storage)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!won) return;
    gsap.fromTo(
      root.current!.querySelector(".gs-win"),
      { scale: 0.4, opacity: 0, rotate: -10 },
      { scale: 1, opacity: 1, rotate: 0, duration: 1, ease: "elastic.out(1, 0.5)" },
    );
  }, [won]);

  const dark = theme === "dark";

  return (
    <section
      id={id}
      ref={root}
      className="relative w-full overflow-hidden bg-powder px-[4vw] py-[12vh] text-ink"
    >
      <div className="mb-[6vh] flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="gs-reveal mb-4 inline-block -rotate-2 rounded-full border-2 border-ink bg-gold px-4 py-1.5 font-judge text-[11px] text-ink shadow-[0_3px_0_#040a2c] md:text-sm">
            {chapter} · Mini game · Heart piece {piece + 1}/3
          </p>
          <h2 className="gs-reveal font-mega text-[15vw] uppercase leading-[0.85] md:text-[8vw]">{title}</h2>
        </div>
        <p className="gs-reveal max-w-md text-lg font-medium text-ink/75 md:text-xl">{subtitle}</p>
      </div>

      <div className={`gs-reveal relative rounded-[1.6rem] border-[5px] border-ink p-[3vw] shadow-[12px_14px_0_rgba(4,10,44,0.18)] md:rounded-[2.4rem] md:p-[2vw] ${dark ? "bg-ink text-powder" : "bg-white text-ink"}`}>
        {children}

        {won && (
          <div className="gs-win pointer-events-none absolute inset-x-0 -top-6 z-20 mx-auto flex w-fit items-center gap-3 rounded-full bg-royal px-6 py-3 font-semibold text-white shadow-[0_20px_60px_-10px_#1f3cff]">
            <HeartIcon filled className="h-6 w-6 text-white" />
            Heart piece {piece + 1} unlocked!
          </div>
        )}
      </div>
    </section>
  );
}
