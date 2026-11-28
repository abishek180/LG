"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { meetState } from "@/components/three/MeetScene";
import { meet } from "@/content/love";

const MeetScene = dynamic(() => import("@/components/three/MeetScene"), { ssr: false });

/** Chennai skyline silhouette (her side) */
function Chennai() {
  return (
    <svg viewBox="0 0 400 160" className="h-full w-full" preserveAspectRatio="xMinYMax meet" aria-hidden>
      <g fill="#0a1a5c">
        <rect x="0" y="80" width="40" height="80" />
        <rect x="45" y="50" width="34" height="110" />
        <rect x="84" y="95" width="30" height="65" />
        {/* clock tower */}
        <rect x="122" y="40" width="26" height="120" />
        <polygon points="118,40 152,40 135,12" />
        <circle cx="135" cy="58" r="7" fill="#7cc4ff" opacity="0.6" />
        <rect x="156" y="70" width="44" height="90" />
        <rect x="206" y="100" width="36" height="60" />
        <rect x="248" y="60" width="28" height="100" />
        <rect x="282" y="110" width="60" height="50" />
      </g>
      <g fill="#7cc4ff" opacity="0.35">
        {Array.from({ length: 18 }).map((_, i) => (
          <rect key={i} x={50 + ((i * 47) % 280)} y={70 + ((i * 29) % 70)} width="5" height="7" />
        ))}
      </g>
    </svg>
  );
}

/** Kanyakumari: sea, rock and lighthouse (my side) */
function Kanyakumari() {
  return (
    <svg viewBox="0 0 400 160" className="h-full w-full" preserveAspectRatio="xMaxYMax meet" aria-hidden>
      <g fill="#0a1a5c">
        <path d="M150 160 L180 120 L215 112 L250 125 L275 160 Z" />
        {/* lighthouse */}
        <polygon points="300,160 330,160 324,60 306,60" />
        <rect x="302" y="48" width="26" height="12" />
        <polygon points="300,48 330,48 315,30" />
      </g>
      <polygon points="315,54 400,30 400,78" fill="#ffd36b" opacity="0.25" />
      <circle cx="315" cy="54" r="5" fill="#ffd36b" />
      <g fill="none" stroke="#7cc4ff" strokeWidth="3" opacity="0.5">
        <path d="M0 140 Q 25 130 50 140 T 100 140 T 150 140 T 200 140 T 250 140 T 300 140 T 350 140 T 400 140" />
        <path d="M0 152 Q 25 142 50 152 T 100 152 T 150 152 T 200 152 T 250 152 T 300 152 T 350 152 T 400 152" opacity="0.6" />
      </g>
    </svg>
  );
}

export default function MeetSoon() {
  const root = useRef<HTMLElement>(null);
  const kmRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=340%",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            meetState.progress = self.progress;
            // km counts down while they run (done when they reach each other)
            const run = Math.min(1, Math.max(0, (self.progress - 0.04) / 0.76));
            if (kmRef.current) kmRef.current.textContent = String(Math.round(meet.km * (1 - run)));
          },
        },
      });

      // distance bar fills from both cities toward the middle
      tl.fromTo(".mt-fill-l, .mt-fill-r", { scaleX: 0 }, { scaleX: 1, duration: 0.76 }, 0.04)
        // cities slide away as they travel
        .to(".mt-city-l", { xPercent: -60, opacity: 0.25, duration: 0.76 }, 0.04)
        .to(".mt-city-r", { xPercent: 60, opacity: 0.25, duration: 0.76 }, 0.04)
        .fromTo(".mt-road-l", { backgroundPositionX: "0px" }, { backgroundPositionX: "-600px", duration: 0.8 }, 0)
        .fromTo(".mt-road-r", { backgroundPositionX: "0px" }, { backgroundPositionX: "600px", duration: 0.8 }, 0)
        // sky warms into a dreamy dusk
        .to(".mt-sky", { opacity: 1, duration: 0.8 }, 0.1);

      meet.lines.forEach((_, i) => {
        const at = 0.06 + i * 0.24;
        tl.fromTo(`.mt-l${i}`, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06, ease: "power2.out" }, at);
        tl.to(`.mt-l${i}`, { opacity: 0, y: -18, duration: 0.05 }, at + 0.18);
      });

      // they hug: heart in the middle blooms, final message lands
      tl.to(".mt-km-wrap", { opacity: 0, scale: 0.8, duration: 0.05 }, 0.82)
        .fromTo(".mt-heart", { scale: 1 }, { scale: 1.8, duration: 0.06, ease: "back.out(3)" }, 0.8)
        .fromTo(".mt-final", { opacity: 0, y: 30, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.07, ease: "back.out(1.8)" }, 0.86)
        .fromTo(".mt-sub", { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.92)
        .to({}, { duration: 0.04 });
    },
    { scope: root },
  );

  const road = "repeating-linear-gradient(90deg, rgba(219,234,255,0.55) 0 38px, transparent 38px 80px)";

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-[linear-gradient(180deg,#040a2c_0%,#0f2280_55%,#3d6bff_100%)]">
      {/* dusk glow layer */}
      <div className="mt-sky pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_85%,rgba(255,170,200,0.28),transparent_70%)] opacity-0" />

      {/* cities */}
      <div className="mt-city-l will-move pointer-events-none absolute bottom-[14%] left-0 h-[26%] w-[48%]">
        <Chennai />
      </div>
      <div className="mt-city-r will-move pointer-events-none absolute bottom-[14%] right-0 h-[26%] w-[48%]">
        <Kanyakumari />
      </div>

      {/* ground + road (dashes move outward = they're travelling inward) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[15%] bg-[linear-gradient(180deg,#0a1a5c,#040a2c)]">
        <div className="mt-road-l absolute left-0 top-[42%] h-[5px] w-1/2" style={{ backgroundImage: road }} />
        <div className="mt-road-r absolute right-0 top-[42%] h-[5px] w-1/2" style={{ backgroundImage: road }} />
      </div>

      {/* route bar */}
      <div className="absolute inset-x-0 top-[10vh] z-20 px-[4vw]">
        <div className="mb-2 flex items-end justify-between text-white">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-sky md:text-xs">📍 {meet.her.city}</p>
            <p className="font-funky text-base md:text-2xl">{meet.her.name}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.3em] text-sky md:text-xs">{meet.me.city} 📍</p>
            <p className="font-funky text-base md:text-2xl">{meet.me.name}</p>
          </div>
        </div>
        <div className="relative flex h-2 items-center rounded-full bg-white/15">
          <div className="mt-fill-l h-full w-1/2 origin-left rounded-l-full bg-[linear-gradient(90deg,#7cc4ff,#3d8bff)]" />
          <div className="mt-fill-r h-full w-1/2 origin-right rounded-r-full bg-[linear-gradient(270deg,#7cc4ff,#3d8bff)]" />
          <span className="mt-heart absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xl md:text-2xl">💙</span>
        </div>
      </div>

      {/* km counter + story */}
      <div className="absolute inset-x-0 top-[19vh] z-20 flex flex-col items-center px-[6vw] text-center text-white md:top-[18vh]">
        <div className="mt-km-wrap flex items-baseline gap-2">
          <span ref={kmRef} className="font-mega text-[18vw] leading-none md:text-[7vw]">
            {meet.km}
          </span>
          <span className="font-mega text-[7vw] text-sky md:text-[2.6vw]">KM</span>
        </div>
        <div className="mt-2 grid w-full place-items-center">
          {meet.lines.map((l, i) => (
            <p key={i} className={`mt-l${i} col-start-1 row-start-1 max-w-[26ch] text-lg font-medium text-ice opacity-0 md:max-w-[40ch] md:text-2xl`}>
              {l}
            </p>
          ))}
        </div>
      </div>

      {/* final message */}
      <div className="pointer-events-none absolute inset-x-0 top-[19vh] z-20 flex flex-col items-center gap-2 px-[6vw] text-center md:top-[17vh]">
        <p className="mt-final font-funky text-[9vw] leading-[1.05] text-white opacity-0 drop-shadow-[0_6px_30px_#1f3cff] md:text-[4.6vw]">{meet.final}</p>
        <p className="mt-sub text-base text-ice/85 opacity-0 md:text-xl">{meet.sub}</p>
      </div>

      {/* the two characters */}
      <div className="absolute inset-0 z-10">
        <MeetScene />
      </div>
    </section>
  );
}
