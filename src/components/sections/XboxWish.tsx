"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { xbox } from "@/content/love";

const GREEN = "#9bf00b";

/**
 * Xbox Series X built in pure CSS 3D (15:30:15 proportions).
 * Transparent by nature, razor sharp at any size, and far cheaper than WebGL.
 */
function SeriesX() {
  const face = "absolute left-1/2 top-1/2 [backface-visibility:hidden]";
  return (
    <div
      className="xbx relative [transform-style:preserve-3d]"
      style={
        {
          "--h": "min(58svh, 96vw)",
          "--w": "calc(var(--h) / 2)",
          width: "var(--w)",
          height: "var(--h)",
          transform: "rotateX(-14deg) rotateY(-32deg)",
        } as React.CSSProperties
      }
    >
      {/* FRONT */}
      <div
        className={face}
        style={{
          width: "var(--w)",
          height: "var(--h)",
          margin: "calc(var(--h) / -2) 0 0 calc(var(--w) / -2)",
          transform: "translateZ(calc(var(--w) / 2))",
          background: "linear-gradient(165deg,#26272b 0%,#141518 45%,#0b0b0d 100%)",
          borderRadius: "6px",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.05)",
        }}
      >
        {/* power button */}
        <div className="absolute left-[10%] top-[5%] grid aspect-square w-[13%] place-items-center rounded-full bg-[#0d0d0f] shadow-[inset_0_1px_2px_rgba(255,255,255,0.15)]">
          <div className="xbx-power aspect-square w-[62%] rounded-full border-2 border-white/90 shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
        </div>
        {/* disc slot */}
        <div className="absolute left-[11%] top-[17%] h-[44%] w-[1.6%] rounded-full bg-black shadow-[inset_0_0_2px_rgba(0,0,0,1),0_0_0_1px_rgba(255,255,255,0.04)]" />
        {/* eject + usb + pairing */}
        <div className="absolute bottom-[6%] left-[10%] flex items-center gap-[10%] w-[60%]">
          <div className="aspect-square w-[9%] rounded-full bg-[#0d0d0f] shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)]" />
          <div className="h-[0.35rem] w-[14%] rounded-[2px] bg-black shadow-[0_0_0_1px_rgba(255,255,255,0.08)]" />
          <div className="aspect-square w-[7%] rounded-full bg-[#0d0d0f] shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)]" />
        </div>
        {/* subtle sheen */}
        <div className="xbx-sheen pointer-events-none absolute inset-0 rounded-[6px] bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.07)_45%,transparent_60%)]" />
      </div>

      {/* RIGHT side (lit) */}
      <div
        className={face}
        style={{
          width: "var(--w)",
          height: "var(--h)",
          margin: "calc(var(--h) / -2) 0 0 calc(var(--w) / -2)",
          transform: "rotateY(90deg) translateZ(calc(var(--w) / 2))",
          background: "linear-gradient(180deg,#2c2d32 0%,#18191c 60%,#0f1012 100%)",
          borderRadius: "6px",
        }}
      >
        {/* side vents near the top */}
        <div
          className="absolute inset-x-[8%] top-[4%] h-[18%] opacity-60"
          style={{ background: "repeating-linear-gradient(90deg,#0a0a0b 0 2px,transparent 2px 7px)" }}
        />
      </div>

      {/* LEFT side (shadow) */}
      <div
        className={face}
        style={{
          width: "var(--w)",
          height: "var(--h)",
          margin: "calc(var(--h) / -2) 0 0 calc(var(--w) / -2)",
          transform: "rotateY(-90deg) translateZ(calc(var(--w) / 2))",
          background: "linear-gradient(180deg,#141518,#08080a)",
          borderRadius: "6px",
        }}
      />

      {/* BACK */}
      <div
        className={face}
        style={{
          width: "var(--w)",
          height: "var(--h)",
          margin: "calc(var(--h) / -2) 0 0 calc(var(--w) / -2)",
          transform: "rotateY(180deg) translateZ(calc(var(--w) / 2))",
          background: "#0c0c0e",
          borderRadius: "6px",
        }}
      />

      {/* TOP: concave vent dish with the iconic green glow */}
      <div
        className={face}
        style={{
          width: "var(--w)",
          height: "var(--w)",
          margin: "calc(var(--w) / -2) 0 0 calc(var(--w) / -2)",
          transform: "rotateX(90deg) translateZ(calc(var(--h) / 2))",
          background: "linear-gradient(135deg,#2a2b30,#141518)",
          borderRadius: "6px",
        }}
      >
        <div
          className="absolute inset-[5%] overflow-hidden rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${GREEN}cc 0%, ${GREEN}55 30%, #0b0b0c 70%)`,
            boxShadow: "inset 0 6px 18px rgba(0,0,0,0.9), inset 0 -2px 6px rgba(255,255,255,0.06)",
          }}
        >
          {/* perforated grille */}
          <div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(circle, transparent 0 38%, #0b0b0c 42%)",
              backgroundSize: "9px 9px",
            }}
          />
          <div className="absolute inset-0 rounded-full shadow-[inset_0_0_30px_10px_rgba(0,0,0,0.75)]" />
        </div>
      </div>

      {/* BOTTOM */}
      <div
        className={face}
        style={{
          width: "var(--w)",
          height: "var(--w)",
          margin: "calc(var(--w) / -2) 0 0 calc(var(--w) / -2)",
          transform: "rotateX(-90deg) translateZ(calc(var(--h) / 2))",
          background: "#060607",
        }}
      />
    </div>
  );
}

export default function XboxWish() {
  const root = useRef<HTMLElement>(null);
  const daysRef = useRef<HTMLSpanElement>(null);

  // Live countdown to 2027 (written straight to the DOM; no re-renders)
  useEffect(() => {
    const target = new Date(2027, 0, 1).getTime();
    const render = () => {
      const d = Math.max(0, Math.ceil((target - Date.now()) / 86_400_000));
      if (daysRef.current) daysRef.current.textContent = d > 0 ? String(d) : "🎉";
    };
    render();
    const id = window.setInterval(render, 60_000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      // console turns as she scrolls past (no pin: light & smooth)
      gsap.fromTo(
        ".xbx",
        { rotateY: -70, rotateX: -10 },
        { rotateY: 20, rotateX: -18, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } },
      );
      gsap.to(".xbx-float", { y: -18, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".xbx-glow", { opacity: 0.95, scale: 1.08, duration: 1.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.fromTo(".xbx-sheen", { xPercent: -60 }, { xPercent: 60, duration: 3.5, repeat: -1, ease: "power1.inOut", repeatDelay: 1.5 });

      gsap.from(".xb-reveal", {
        y: 60,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 65%" },
      });
      gsap.from(".xb-check", {
        x: -30,
        opacity: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: "back.out(2)",
        scrollTrigger: { trigger: ".xb-list", start: "top 80%" },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative w-full overflow-hidden px-[4vw] py-[14vh] text-white"
      style={{ background: "radial-gradient(60% 50% at 70% 45%, rgba(155,240,11,0.14), transparent 70%), linear-gradient(180deg,#040a2c 0%,#071233 55%,#040a2c 100%)" }}
    >
      {/* mega background year */}
      <div className="pointer-events-none absolute inset-x-0 top-[6vh] no-echo select-none text-center font-mega text-[42vw] leading-none text-white/[0.04] md:text-[34vw]">
        2027
      </div>

      <div className="relative grid items-center gap-[8vh] md:grid-cols-2 md:gap-[4vw]">
        {/* copy */}
        <div className="order-2 flex flex-col gap-6 md:order-1">
          <p className="xb-reveal text-xs font-semibold uppercase tracking-[0.4em] md:text-sm" style={{ color: GREEN }}>
            {xbox.kicker}
          </p>
          <h2 className="xb-reveal font-mega text-[17vw] uppercase leading-[0.85] md:text-[8.5vw]">
            {xbox.title[0]} <span style={{ color: GREEN }}>{xbox.title[1]}</span>
          </h2>
          <div className="flex flex-col gap-2">
            {xbox.lines.map((l, i) => (
              <p key={i} className={`xb-reveal ${i === 1 ? "font-funky text-[7vw] leading-tight md:text-[2.8vw]" : "text-lg text-ice/80 md:text-xl"}`}>
                {l}
              </p>
            ))}
          </div>

          {/* wishlist */}
          <div className="xb-list xb-reveal glass rounded-[28px] p-5 md:max-w-[34vw] md:p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.3em] text-sky">My wishlist</span>
              <span className="text-xs text-ice/70">
                <span ref={daysRef} className="font-mega text-2xl" style={{ color: GREEN }}>
                  –
                </span>{" "}
                days to 2027
              </span>
            </div>
            <ul className="flex flex-col gap-2.5">
              {xbox.wishlist.map((w) => (
                <li key={w.item} className="xb-check flex items-center gap-3 text-base md:text-lg">
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-sm font-bold ${w.done ? "bg-sky text-ink" : "border-2 border-white/40"}`}
                  >
                    {w.done ? "✓" : ""}
                  </span>
                  <span className={w.done ? "text-ice/60 line-through" : "font-semibold"}>{w.item}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="xb-reveal text-sm italic text-ice/50">{xbox.terms}</p>
        </div>

        {/* console */}
        <div className="order-1 grid min-h-[64svh] place-items-center [perspective:1600px] md:order-2">
          <div className="xbx-float relative grid place-items-center">
            {/* green glow rising from the vent */}
            <div
              className="xbx-glow pointer-events-none absolute left-1/2 top-[-12%] h-[38%] w-[120%] -translate-x-1/2 rounded-full opacity-70"
              style={{ background: `radial-gradient(50% 50% at 50% 60%, ${GREEN}88, transparent 70%)` }}
            />
            <SeriesX />
            {/* floor shadow */}
            <div className="pointer-events-none absolute -bottom-[10%] left-1/2 h-[8%] w-[90%] -translate-x-1/2 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(0,0,0,0.7),transparent_70%)]" />
            {/* price tag joke */}
            <div className="absolute -right-[18%] top-[18%] rotate-12 rounded-2xl bg-white px-4 py-2 text-center text-ink shadow-xl md:-right-[30%]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-royal">Gift from</p>
              <p className="font-funky text-lg leading-tight">Chellakutty</p>
              <p className="text-[10px] text-ink/60">(pending 2027)</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
