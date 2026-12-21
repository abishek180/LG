"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PAGE_READY_EVENT, setPageRevealed } from "@/lib/loading";
import { isGateUp, navState, registerNavigator } from "@/lib/transition";
import { cursorLabel } from "@/lib/cursor";
import { pageByHref } from "@/content/occasions";

/**
 * matvoyce-style page change: a marching blue zigzag wipes up over the page,
 * the next page's name pops in a thick-bordered white pill ("LOADING…" rides
 * the cursor), and the zigzag wipes away once the new page has rendered.
 */
export default function PageTransition() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    let safety = 0;
    let poll = 0;
    let march: gsap.core.Tween | null = null;

    // reveal only once the URL has changed AND the new page says its 3D is ready
    let ready = false;
    let target = "";
    const onReady = () => (ready = true);

    const reveal = () => {
      clearTimeout(safety);
      clearInterval(poll);
      window.removeEventListener(PAGE_READY_EVENT, onReady);
      const lenis = window.__lenis;
      window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
      lenis?.resize();
      if (!isGateUp()) lenis?.start();
      ScrollTrigger.refresh();
      setPageRevealed(true);
      cursorLabel.set("");
      gsap
        .timeline({
          onComplete: () => {
            navState.busy = false;
            march?.kill();
            gsap.set(el, { visibility: "hidden" });
          },
        })
        .to(q(".pt-pill"), { scale: 0.6, rotate: 8, opacity: 0, duration: 0.35, ease: "power3.in" })
        .to(q(".pt-sticker"), { scale: 0, rotate: 60, duration: 0.3, ease: "power2.in" }, 0)
        .to(q(".pt-zig"), { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: "expo.inOut" }, 0.15);
    };

    const go = (href: string, label: string) => {
      if (navState.busy) return;
      navState.busy = true;
      setPageRevealed(false);
      q(".pt-text")[0].textContent = label;
      const desktop = window.innerWidth >= 768;
      q(".pt-pill")[0].style.fontSize = `${Math.min(desktop ? 6.5 : 12, (desktop ? 62 : 74) / Math.max(1, label.length))}vw`;
      q(".pt-sticker")[0].textContent = pageByHref(href)?.sticker ?? "💙";
      window.__lenis?.stop();
      cursorLabel.set("LOADING…");
      gsap.set(el, { visibility: "visible" });
      march = gsap.fromTo(q(".pt-zig"), { backgroundPositionX: "0px" }, { backgroundPositionX: "240px", duration: 1.6, repeat: -1, ease: "none" });
      gsap
        .timeline({
          onComplete: () => {
            ready = false;
            target = href;
            window.addEventListener(PAGE_READY_EVENT, onReady);
            poll = window.setInterval(() => ready && window.location.pathname === target && reveal(), 80);
            safety = window.setTimeout(reveal, 15000);
            router.push(href);
          },
        })
        .fromTo(q(".pt-zig"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "expo.inOut" })
        .fromTo(q(".pt-pill"), { scale: 0, rotate: -18, opacity: 1 }, { scale: 1, rotate: -3, duration: 0.7, ease: "back.out(2.4)" }, 0.45)
        .fromTo(q(".pt-sticker"), { scale: 0, rotate: -80 }, { scale: 1, rotate: -12, duration: 0.6, ease: "back.out(2.6)" }, 0.6);
    };

    return registerNavigator(go);
  }, [router]);

  return (
    <div ref={root} className="pointer-events-auto fixed inset-0 z-[96] overflow-hidden" style={{ visibility: "hidden" }} aria-hidden>
      <div className="pt-zig absolute inset-0" style={{ clipPath: "inset(100% 0% 0% 0%)" }} />
      <div className="absolute inset-0 grid place-items-center px-[4vw]">
        <div className="relative">
          <div className="pt-pill rounded-[0.35em] border-[0.06em] border-ink bg-white px-[0.4em] pb-[0.08em] pt-[0.12em] text-ink shadow-[0.06em_0.08em_0_#040a2c]">
            <span className="pt-text block whitespace-nowrap font-judge" />
          </div>
          <span className="pt-sticker sticker absolute -right-[5vw] -top-[6vw] h-[14vw] w-[14vw] bg-royal text-[7vw] md:-right-[2.4vw] md:-top-[3vw] md:h-[6vw] md:w-[6vw] md:text-[3vw]" />
          <p className="mt-5 text-center font-judge text-xs text-ink md:hidden">
            LOADING<span className="pt-dots" />
          </p>
        </div>
      </div>
    </div>
  );
}
