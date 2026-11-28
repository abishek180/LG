"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLoveProgress } from "@/context/LoveProgress";
import { HeartIcon } from "@/components/ui/HeartHUD";
import { letter } from "@/content/love";

const GAMES = [
  { id: "#game-catch", name: "Catch my heart" },
  { id: "#game-quiz", name: "The very serious quiz" },
  { id: "#game-memory", name: "Match our things" },
];

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="lw inline-block">
          {w}&nbsp;
        </span>
      ))}
    </>
  );
}

export default function Letter() {
  const root = useRef<HTMLElement>(null);
  const { pieces, allWon } = useLoveProgress();
  const [opened, setOpened] = useState(false);

  useGSAP(
    () => {
      gsap.from(".env-wrap", {
        y: 120,
        rotate: -6,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 65%" },
      });
      gsap.to(".seal", { scale: 1.08, duration: 0.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
    },
    { scope: root },
  );

  // Paper reveal after state flips to opened
  useGSAP(
    () => {
      if (!opened) return;
      ScrollTrigger.refresh();
      gsap.timeline()
        .from(".paper", { y: 80, opacity: 0, scale: 0.96, duration: 1, ease: "power3.out" })
        .from(".lw", { opacity: 0, y: 12, stagger: 0.022, duration: 0.5, ease: "power2.out" }, 0.4)
        .from(".sig", { opacity: 0, scale: 0.6, rotate: -8, duration: 0.8, ease: "back.out(2)" }, ">-0.2");
      window.__lenis?.scrollTo(".paper", { offset: -40, duration: 1.4 });
    },
    { scope: root, dependencies: [opened] },
  );

  const breakSeal = () => {
    gsap.timeline({ onComplete: () => setOpened(true) })
      .to(".slot-heart", { scale: 1.5, duration: 0.25, stagger: 0.1, ease: "back.out(3)" })
      .to(".slot-heart", { x: 0, y: 0, scale: 0, opacity: 0, duration: 0.4, stagger: 0.08, ease: "power3.in" })
      .to(".seal", { scale: 1.6, rotate: 25, opacity: 0, duration: 0.5, ease: "power2.in" }, ">-0.1")
      .to(".flap", { rotateX: 180, duration: 0.8, ease: "power3.inOut" }, ">-0.2")
      .to(".peek", { yPercent: -55, duration: 0.8, ease: "power3.out" }, ">-0.3")
      .to(".env-wrap", { y: -40, opacity: 0, scale: 0.9, duration: 0.6, ease: "power2.in" }, ">0.2");
  };

  return (
    <section ref={root} id="letter" className="relative w-full overflow-hidden bg-[radial-gradient(90%_60%_at_50%_0%,#dbeaff,#eef4ff_60%)] px-[4vw] py-[14vh] text-ink">
      <div className="mb-[8vh] text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.4em] text-royal md:text-sm">Chapter 08 · The reward</p>
        <h2 className="font-mega text-[16vw] uppercase leading-[0.85] md:text-[9vw]">
          A letter <span className="text-royal">for you</span>
        </h2>
      </div>

      {!opened && (
        <div className="env-wrap mx-auto flex w-full flex-col items-center gap-10">
          {/* Envelope */}
          <div className="relative aspect-[3/2] w-[88vw] [perspective:1400px] md:w-[50vw]">
            {/* letter peeking */}
            <div className="peek absolute inset-x-[6%] top-[8%] h-[80%] rounded-xl bg-white p-6 shadow-md">
              <p className="font-funky text-2xl text-royal md:text-3xl">{letter.greeting}</p>
            </div>
            {/* body */}
            <div className="absolute inset-0 rounded-2xl bg-[linear-gradient(160deg,#3d8bff,#1f3cff)] shadow-[0_40px_80px_-30px_#1f3cff]" />
            <div className="absolute inset-0 rounded-2xl bg-[linear-gradient(160deg,#5b9dff,#2846ff)] [clip-path:polygon(0_100%,50%_45%,100%_100%)]" />
            <div className="absolute inset-0 rounded-2xl bg-[linear-gradient(160deg,#4a92ff,#2240ff)] [clip-path:polygon(0_0,50%_55%,0_100%)]" />
            <div className="absolute inset-0 rounded-2xl bg-[linear-gradient(160deg,#4a92ff,#2240ff)] [clip-path:polygon(100%_0,50%_55%,100%_100%)]" />
            {/* flap */}
            <div className="flap absolute inset-x-0 top-0 h-[58%] origin-top [transform-style:preserve-3d]">
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#6aa8ff,#2f50ff)] [clip-path:polygon(0_0,100%_0,50%_100%)] [backface-visibility:hidden]" />
            </div>
            {/* wax seal */}
            <button
              onClick={allWon ? breakSeal : undefined}
              aria-label={allWon ? "Break the seal" : "Locked"}
              className={`seal absolute left-1/2 top-[52%] z-10 grid h-[22%] w-auto aspect-square -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#9fd2ff,#1f3cff_55%,#0a1a5c)] text-[5vw] shadow-[inset_0_-6px_12px_rgba(0,0,0,0.35),0_10px_30px_-5px_#040a2c] md:text-[2.6vw] ${allWon ? "cursor-pointer" : "cursor-not-allowed"}`}
            >
              {allWon ? "💙" : "🔒"}
            </button>
          </div>

          {/* Slots */}
          <div className="flex items-center gap-4">
            {pieces.map((p, i) => (
              <div key={i} className={`grid h-16 w-16 place-items-center rounded-2xl border-2 border-dashed md:h-20 md:w-20 ${p ? "border-royal bg-white" : "border-ink/25"}`}>
                <HeartIcon filled={p} className={`h-9 w-9 md:h-11 md:w-11 ${p ? "slot-heart text-royal" : "text-ink/25"}`} />
              </div>
            ))}
          </div>

          {allWon ? (
            <button onClick={breakSeal} className="rounded-full bg-royal px-9 py-4 text-lg font-bold text-white shadow-[0_20px_50px_-15px_#1f3cff] transition hover:scale-105">
              Break the seal 💌
            </button>
          ) : (
            <div className="flex flex-col items-center gap-4 text-center">
              <p className="max-w-md text-lg text-ink/70">
                Locked! Win all 3 heart pieces to open it. No cheating, Chellakutty 😤
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {GAMES.map((g, i) =>
                  pieces[i] ? null : (
                    <button key={g.id} onClick={() => window.__lenis?.scrollTo(g.id, { offset: -20, duration: 1.6 })} className="rounded-full border border-ink/20 bg-white px-5 py-2.5 text-sm font-semibold transition hover:border-royal hover:text-royal">
                      Play: {g.name} ↑
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {opened && (
        <article className="paper relative mx-auto w-full rounded-4xl bg-white px-[6vw] py-[8vh] shadow-[0_50px_120px_-40px_rgba(31,60,255,0.55)] md:px-[10vw]">
          <span className="absolute right-[5vw] top-[5vh] text-5xl">💌</span>
          <p className="mb-[5vh] font-funky text-[9vw] leading-none text-royal md:text-[4.5vw]">
            <Words text={letter.greeting} />
          </p>
          <div className="flex flex-col gap-[3vh] text-xl leading-relaxed text-ink/85 md:text-[1.9vw] md:leading-[1.55]">
            {letter.paragraphs.map((p, i) => (
              <p key={i}>
                <Words text={p} />
              </p>
            ))}
          </div>
          <div className="mt-[7vh] text-right">
            <p className="text-lg text-ink/60 md:text-xl">{letter.signoff}</p>
            <p className="sig inline-block font-funky text-[10vw] leading-tight text-royal md:text-[4vw]">{letter.signature}</p>
          </div>
        </article>
      )}
    </section>
  );
}
