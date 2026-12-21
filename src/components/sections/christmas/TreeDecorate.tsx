"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { Orn, OrnKind } from "@/components/three/TreeScene";
import { christmas } from "@/content/occasions";

const TreeScene = dynamic(() => import("@/components/three/TreeScene"), { ssr: false });
const { tree } = christmas;
const KINDS: { kind: OrnKind; label: string; swatch: string }[] = [
  { kind: "blue", label: "Blue bauble", swatch: "radial-gradient(circle at 35% 30%,#9fc0ff,#2f5bff 55%,#0a1a5c)" },
  { kind: "gold", label: "Gold bauble", swatch: "radial-gradient(circle at 35% 30%,#fff1c4,#f5c56b 55%,#8a5a10)" },
  { kind: "heart", label: "Heart", swatch: "radial-gradient(circle at 35% 30%,#ffc2d9,#ff5c93 60%,#b3245f)" },
  { kind: "candy", label: "Candy", swatch: "repeating-linear-gradient(45deg,#ffc2d9 0 6px,#fff 6px 12px)" },
];
const MAX = 40;

/** 🎄 Decorate our first tree: pick an ornament, tap the tree to hang it. */
export default function TreeDecorate() {
  const root = useRef<HTMLElement>(null);
  const [kind, setKind] = useState<OrnKind>("blue");
  const [orns, setOrns] = useState<Orn[]>([]);
  const nextId = useRef(0);
  const done = orns.length >= tree.goal;

  useGSAP(
    () => {
      gsap.from(".td-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );

  const add = (pos: [number, number, number]) => {
    if (orns.length >= MAX) return;
    navigator.vibrate?.(15);
    const list = [...orns, { id: nextId.current++, kind, pos }];
    setOrns(list);
    if (list.length === tree.goal) {
      gsap.fromTo(".td-done", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1.8)", delay: 0.4 });
      navigator.vibrate?.([60, 50, 60, 50, 160]);
    }
  };

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-[radial-gradient(70%_60%_at_60%_50%,#14287a,#081443_55%,#040a2c)] px-[4vw] py-[10vh] text-powder">
      <div className="grid items-center gap-[4vh] md:grid-cols-[1fr_1.2fr] md:gap-[4vw]">
        <div className="order-2 text-center md:order-1 md:text-left">
          <p className="td-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Our first tree</p>
          <h2 className="td-in mt-2 font-judge text-[13vw] md:text-[6vw]">
            Deck it, <span className="gold-shine">darling</span>
          </h2>
          <p className="td-in mt-4 text-base text-ice/80 md:max-w-md md:text-lg">{tree.intro}</p>

          <div className="td-in mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            {KINDS.map((k) => (
              <button
                key={k.kind}
                onClick={() => setKind(k.kind)}
                aria-pressed={kind === k.kind}
                className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${kind === k.kind ? "-rotate-2 border-gold bg-gold text-ink shadow-[0_4px_0_#040a2c]" : "border-white/25 text-white hover:border-white/60"}`}
              >
                <span className="h-5 w-5 rounded-full border-2 border-white" style={{ background: k.swatch }} />
                {k.label}
              </button>
            ))}
          </div>

          <div className="td-in mt-6 flex items-center justify-center gap-4 md:justify-start">
            <span className="font-judge text-2xl text-gold">
              {Math.min(orns.length, tree.goal)} / {tree.goal}
            </span>
            <div className="h-2 w-40 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#7cc4ff,#f5c56b)] transition-[width] duration-500" style={{ width: `${Math.min(1, orns.length / tree.goal) * 100}%` }} />
            </div>
            {orns.length > 0 && (
              <button onClick={() => setOrns(orns.slice(0, -1))} className="text-sm text-ice/60 underline-offset-4 hover:underline">
                Undo
              </button>
            )}
          </div>
          <p className="td-done mt-6 font-funky text-[6.5vw] leading-tight text-champagne opacity-0 md:text-[2.2vw]">{tree.done}</p>
        </div>

        <div className="td-in relative order-1 mx-auto aspect-square w-[92vw] max-w-[640px] md:order-2">
          <TreeScene orns={orns} onAdd={add} done={done} />
          <p className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-xs text-ice/50">Tap the tree to hang · drag sideways to spin</p>
        </div>
      </div>
    </section>
  );
}
