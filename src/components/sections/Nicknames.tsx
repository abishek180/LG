"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { badges, her } from "@/content/love";

const avatars = ["🥰", "🧸", "💍", "🤫"];
const tints = [
  "from-[#dbeaff] to-[#9cc9ff]",
  "from-[#c9d6ff] to-[#8aa2ff]",
  "from-[#e3f1ff] to-[#7cc4ff]",
  "from-[#d8d0ff] to-[#a9b4ff]",
];

function Barcode() {
  const bars = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 1];
  return (
    <div className="flex h-6 items-stretch gap-0.5">
      {bars.map((w, i) => (
        <span key={i} className="bg-ink" style={{ width: w }} />
      ))}
    </div>
  );
}

/** Nicknames as hanging ID badges, glitch-in + mega marquee (clips 1 & 3). */
export default function Nicknames() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Badges swing with scroll speed, then settle
      const swing = gsap.quickTo(".badge-swing", "rotate", { duration: 1.2, ease: "elastic.out(1, 0.3)" });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=180%",
          scrub: 1,
          pin: true, anticipatePin: 1,
          onUpdate: (self) => swing(gsap.utils.clamp(-14, 14, self.getVelocity() / -120)),
        },
      });

      // Glitch bars wipe away (clip 1)
      tl.to(".glitch-bar", { scaleY: 0, stagger: { each: 0.02, from: "random" }, ease: "power2.in", duration: 0.25 }, 0)
        // Marquee rows slide in opposite directions
        .fromTo(".marq-a", { xPercent: 0 }, { xPercent: -45, ease: "none", duration: 1 }, 0)
        .fromTo(".marq-b", { xPercent: -45 }, { xPercent: 0, ease: "none", duration: 1 }, 0)
        .from(".nick-head > *", { yPercent: 120, opacity: 0, stagger: 0.05, duration: 0.2 }, 0.1)
        // Badges drop in from the ceiling
        .from(".badge", { y: () => -window.innerHeight, rotate: (i) => (i % 2 ? 25 : -25), stagger: 0.07, duration: 0.35, ease: "back.out(1.2)" }, 0.2)
        .from(".nick-string", { scaleX: 0, duration: 0.25, ease: "power2.out" }, 0.15);

      // Idle sway
      gsap.utils.toArray<HTMLElement>(".badge-idle").forEach((el, i) => {
        gsap.to(el, { rotate: i % 2 ? 2.5 : -2.5, duration: 2 + i * 0.3, repeat: -1, yoyo: true, ease: "sine.inOut" });
      });
    },
    { scope: root },
  );

  const marquee = [...her.nicknames, ...her.nicknames].join(" ♥ ");

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-ink">
      {/* Mega outline marquee */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-[2vh] font-mega uppercase leading-none">
        <div className="marq-a will-move whitespace-nowrap text-[18vw] text-outline text-royal/60">{marquee}</div>
        <div className="marq-b no-echo will-move whitespace-nowrap text-[18vw] text-navy">{marquee}</div>
      </div>

      {/* Heading */}
      <div className="nick-head absolute inset-x-0 top-[9vh] z-20 overflow-hidden px-[4vw] text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-sky md:text-sm">Official records</p>
        <h2 className="font-funky text-[9vw] leading-tight text-powder md:text-[4.6vw]">
          4 names. All of them mean <span className="text-azure">mine.</span>
        </h2>
      </div>

      {/* String */}
      <div className="nick-string absolute inset-x-0 top-[33vh] z-10 hidden h-0.5 origin-left bg-linear-to-r from-transparent via-sky/70 to-transparent md:block" />

      {/* Badges */}
      <div className="absolute inset-x-0 top-[24vh] z-10 grid grid-cols-2 gap-x-[4vw] gap-y-[1vh] px-[4vw] md:top-[33vh] md:grid-cols-4 md:gap-y-[3vh]">
        {badges.map((b, i) => (
          <div key={b.name} className="badge flex justify-center">
            <div className="badge-swing origin-top">
              <div className="badge-idle flex origin-top flex-col items-center">
                {/* lanyard */}
                <div className="h-[4vh] w-0.75 bg-linear-to-b from-sky/80 to-azure md:h-[6vh]" />
                <div className="h-3 w-8 rounded-sm bg-peri/80" />
                <article
                  className={`relative -mt-1 w-[42vw] rounded-2xl bg-linear-to-br ${tints[i]} p-3 text-ink shadow-[0_30px_60px_-20px_rgba(31,60,255,0.6)] md:w-[19vw] md:p-4`}
                >
                  <div className="mb-3 flex items-center justify-between text-[9px] font-bold uppercase tracking-widest md:text-[10px]">
                    <span>Anusree · ID</span>
                    <span>#143</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/70 text-2xl md:h-16 md:w-16 md:text-3xl">
                      {avatars[i]}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-funky text-[3.6vw] leading-tight md:text-2xl">{b.name}</h3>
                      <p className="text-[10px] font-semibold opacity-70 md:text-xs">{b.role}</p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg bg-white/50 px-2 py-1.5 text-[10px] md:text-xs">
                    <span className="opacity-60">Clearance: </span>
                    <b>{b.clearance}</b>
                  </div>
                  <p className="mt-2 hidden text-xs leading-snug opacity-75 md:block">{b.note}</p>
                  <div className="mt-3 hidden items-end justify-between md:flex">
                    <Barcode />
                    <span className="text-lg">💙</span>
                  </div>
                </article>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Glitch bars overlay (wipes away on scroll) */}
      <div className="pointer-events-none absolute inset-0 z-30 flex flex-col">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className={`glitch-bar flex-1 origin-top ${i % 3 === 1 ? "bg-royal" : "bg-[#9fc0ff]"}`} />
        ))}
      </div>
    </section>
  );
}
