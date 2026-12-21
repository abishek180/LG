"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import RollText from "./RollText";
import TransitionLink from "./TransitionLink";
import { pages } from "@/content/occasions";
import { isUnlocked, useNow } from "@/lib/time";
import { isGateUp, menuStore, navState } from "@/lib/transition";

function countdown(unlocks: string, now: number) {
  const ms = new Date(unlocks).getTime() - now;
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d}d ${h}h` : `${h}h ${Math.floor((ms % 3600000) / 60000)}m`;
}

const TILTS = [-12, 9, -7, 11, -9];

/** "MENU +" sticker button → full-screen menu with giant rolling links. */
export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const now = useNow();
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(".mn-panel", { visibility: "visible" })
        .fromTo(".mn-bg", { clipPath: "circle(0% at 100% 0%)" }, { clipPath: "circle(150% at 100% 0%)", duration: 0.9, ease: "expo.inOut" })
        .fromTo(".mn-item", { yPercent: 120, rotate: 3, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, stagger: 0.07, duration: 0.8, ease: "expo.out" }, 0.35)
        .fromTo(".mn-sticker", { scale: 0, rotate: -90 }, { scale: 1, rotate: (i) => TILTS[i % TILTS.length], stagger: 0.07, duration: 0.6, ease: "back.out(2.4)" }, 0.55)
        .fromTo(".mn-foot", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, 0.7);
    },
    { scope: root },
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    menuStore.set(open);
    if (open) {
      tl.current?.timeScale(1).play();
      window.__lenis?.stop();
    } else {
      tl.current?.timeScale(1.6).reverse();
      if (!navState.busy && !isGateUp()) window.__lenis?.start();
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={root}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="roll-host fixed right-3 top-3 z-[92] flex items-center gap-2 rounded-full border-2 border-ink bg-gold px-4 py-2 font-judge text-sm text-ink shadow-[0_4px_0_#040a2c] transition-transform hover:-rotate-3 active:translate-y-[2px] active:shadow-[0_2px_0_#040a2c] md:right-[2.5vw] md:top-5 md:px-5 md:text-base"
      >
        <RollText text={open ? "CLOSE" : "MENU"} alt="#1f3cff" />
        <span className={`inline-block text-lg leading-none transition-transform duration-500 ${open ? "rotate-[135deg]" : ""}`}>+</span>
      </button>

      <nav className="mn-panel fixed inset-0 z-[91]" style={{ visibility: "hidden" }} aria-hidden={!open}>
        <div className="mn-bg absolute inset-0 overflow-hidden bg-[radial-gradient(100%_80%_at_80%_0%,#1f3cff_0%,#0a1a5c_55%,#040a2c_100%)]">
          <div className="flex h-full flex-col justify-center gap-[2.2vh] px-[5vw] pt-16 md:gap-[1vh] md:px-[6vw]">
            {pages.map((p, i) => {
              const here = p.href === pathname;
              const locked = !isUnlocked(p.unlocks, now);
              return (
                <div key={p.href} className="overflow-hidden pb-[0.6vh]">
                  <TransitionLink
                    href={p.href}
                    onGo={() => setOpen(false)}
                    tabIndex={open ? 0 : -1}
                    className="mn-item mn-link roll-host group relative flex items-end gap-[3vw] md:gap-[2vw]"
                  >
                    <span className="mb-[1.4vw] font-judge text-xs text-sky md:text-base">({String(i + 1).padStart(2, "0")})</span>
                    <span className={`relative font-judge text-[12vw] max-md:[font-variation-settings:'wdth'_62]! md:text-[7.4vw] ${here ? "text-gold" : "text-powder"}`}>
                      <RollText text={p.label.toUpperCase()} alt={here ? "#ffe6ad" : "#7cc4ff"} />
                      <span className="mn-sticker sticker absolute -right-[9vw] -top-[1vw] h-[10vw] w-[10vw] bg-royal text-[5vw] md:-right-[5vw] md:h-[5vw] md:w-[5vw] md:text-[2.4vw]">
                        {locked ? "🔒" : p.sticker}
                      </span>
                    </span>
                    <span className="mb-[1.6vw] ml-auto hidden text-right text-sm text-ice/70 md:block">
                      {here ? <span className="text-gold">● You are here</span> : locked ? `Opens in ${countdown(p.unlocks!, now)}` : p.caption}
                    </span>
                  </TransitionLink>
                </div>
              );
            })}
          </div>
          <div className="mn-foot absolute inset-x-0 bottom-0 flex items-center justify-between px-[5vw] py-5 text-xs uppercase tracking-[0.25em] text-ice/60 md:px-[6vw]">
            <span>Made with 💙 for Anusree</span>
            <span className="hidden md:inline">Chennai ↔ Kanyakumari · since 9.12.2018</span>
          </div>
        </div>
      </nav>
    </div>
  );
}
