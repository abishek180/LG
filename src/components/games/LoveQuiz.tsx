"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useLoveProgress } from "@/context/LoveProgress";
import { quiz, type QuizOption } from "@/content/love";
import { SINCE } from "@/lib/anniversary";
import GameShell from "./GameShell";

const TIME = 12; // seconds per question
const LIVES = 3;

/** "{days}" / "{days-1}" / "{days+10}" → the real numbers, today */
const fill = (label: string) =>
  label.replace(/\{days([+-]\d+)?\}/, (_, off) => {
    const days = Math.floor((Date.now() - SINCE) / 86400000);
    return (days + (off ? Number(off) : 0)).toLocaleString("en-IN");
  });

function RunawayButton({ label, arena }: { label: string; arena: React.RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [dodges, setDodges] = useState(0);
  const taunts = ["No", "nope 😝", "try harder", "can't catch me", "LOL no", "give up 💙"];
  const flee = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const btn = ref.current!;
    const box = arena.current!.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    gsap.to(btn, {
      x: gsap.utils.random(-box.width / 2 + b.width, box.width / 2 - b.width),
      y: gsap.utils.random(-box.height / 3, box.height / 3),
      rotate: gsap.utils.random(-20, 20),
      duration: 0.35,
      ease: "back.out(2)",
    });
    setDodges((d) => d + 1);
  };
  return (
    <button ref={ref} onPointerEnter={flee} onPointerDown={flee} onClick={flee} className="relative z-10 rounded-full border-[3px] border-ink/30 bg-white px-7 py-4 font-judge text-ink/60">
      {dodges ? taunts[dodges % taunts.length] : label}
    </button>
  );
}

type Phase = "intro" | "ask" | "right" | "lost" | "done";

/**
 * The impossible quiz about us: 12 s per question, 3 lives, options shuffle on
 * every attempt, look-alike answers and trick questions. Lose all lives and
 * it's back to question 1.
 */
export default function LoveQuiz() {
  const { pieces, win } = useLoveProgress();
  const [phase, setPhase] = useState<Phase>(pieces[1] ? "done" : "intro");
  const [step, setStep] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [order, setOrder] = useState<number[]>(() => quiz[0].options.map((_, i) => i));
  const [msg, setMsg] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const arena = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const timer = useRef<gsap.core.Tween | null>(null);
  const livesRef = useRef(LIVES);
  const q = quiz[step];

  const shuffled = (n: number) => {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const loseLife = (why: string) => {
    livesRef.current -= 1;
    setLives(livesRef.current);
    navigator.vibrate?.(90);
    gsap.fromTo(card.current, { x: -14 }, { x: 0, duration: 0.6, ease: "elastic.out(1, 0.2)" });
    if (livesRef.current <= 0) {
      timer.current?.kill();
      setPhase("lost");
      setMsg(why);
      return;
    }
    setMsg(why);
    ask(step); // same question, new order, fresh timer
  };

  const ask = (i: number) => {
    setStep(i);
    setOrder(shuffled(quiz[i].options.length));
    setPhase("ask");
  };

  // timer bar per question attempt
  useEffect(() => {
    if (phase !== "ask" || !bar.current) return;
    timer.current?.kill();
    timer.current = gsap.fromTo(
      bar.current,
      { scaleX: 1, backgroundColor: "#1f3cff" },
      {
        scaleX: 0,
        backgroundColor: "#ff3c6a",
        duration: TIME,
        ease: "none",
        onComplete: () => loseLife("⏰ Too slow! You're never this slow replying to me… oh wait."),
      },
    );
    return () => {
      timer.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, step, order]);

  const start = () => {
    livesRef.current = LIVES;
    setLives(LIVES);
    setMsg("");
    ask(0);
  };

  const choose = (o: QuizOption) => {
    if (phase !== "ask") return;
    if (!o.correct) return loseLife(o.reply ?? "Wrong! 😤");
    timer.current?.kill();
    setMsg(q.win);
    setPhase("right");
    gsap.fromTo(card.current, { scale: 0.97 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  };

  const next = () => {
    if (step + 1 >= quiz.length) {
      setPhase("done");
      win(1);
      return;
    }
    setMsg("");
    ask(step + 1);
  };

  return (
    <GameShell
      id="game-quiz"
      piece={1}
      chapter="Chapter 05"
      title="The impossible quiz"
      subtitle={`${quiz.length} questions about us. ${TIME} seconds each. ${LIVES} lives. The answers move around. Lose all lives and you start over. 😈`}
      theme="light"
    >
      <div ref={arena} className="relative grid min-h-[70vh] w-full place-items-center overflow-hidden rounded-[1.2rem] bg-[linear-gradient(135deg,#dbeaff,#a9c8ff_50%,#7cc4ff)] p-6 md:p-12">
        {/* progress + lives */}
        <div className="absolute inset-x-6 top-6 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {quiz.map((_, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full border border-ink/20 transition-colors ${i < step || phase === "done" ? "bg-royal" : i === step && phase !== "intro" ? "bg-gold" : "bg-white/60"}`} />
            ))}
          </div>
          <span className="text-xl" aria-label={`${lives} lives`}>
            {Array.from({ length: LIVES }, (_, i) => (i < lives ? "❤️" : "🖤")).join("")}
          </span>
        </div>

        <div ref={card} className="flex w-full flex-col items-center gap-6 pt-8 text-center">
          {phase === "intro" && (
            <>
              <p className="font-funky text-[9vw] leading-tight text-ink md:text-[4vw]">Think you know us? 🧐</p>
              <p className="max-w-md text-ink/70">Every answer is about us. Some questions are traps. Read slowly… but not too slowly.</p>
              <button onClick={start} className="rounded-full border-[3px] border-ink bg-gold px-8 py-3.5 font-judge text-lg shadow-[0_5px_0_#040a2c] active:translate-y-[3px]">
                Start the quiz ⏱️
              </button>
            </>
          )}

          {(phase === "ask" || phase === "right") && (
            <>
              <p className="font-judge text-sm text-royal">
                Question {step + 1}/{quiz.length}
                {q.hint ? ` · ${q.hint}` : ""}
              </p>
              <h3 className="max-w-[20ch] font-funky text-[8.5vw] leading-[1.05] text-ink md:text-[4vw]">{q.q}</h3>
              {/* time left */}
              <div className="h-3 w-full max-w-md overflow-hidden rounded-full border-2 border-ink bg-white">
                <div ref={bar} className="h-full w-full origin-left" style={{ background: "#1f3cff" }} />
              </div>

              {phase === "ask" ? (
                <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                  {order.map((k) => {
                    const o = q.options[k];
                    return o.runaway ? (
                      <RunawayButton key={`${step}-${k}`} label={o.label} arena={arena} />
                    ) : (
                      <button
                        key={`${step}-${k}-${lives}`}
                        onClick={() => choose(o)}
                        className="rounded-2xl border-[3px] border-ink bg-white px-5 py-4 font-judge text-base text-ink shadow-[0_5px_0_#040a2c] transition hover:-translate-y-0.5 hover:bg-gold active:translate-y-[3px] active:shadow-[0_2px_0_#040a2c] md:text-lg"
                      >
                        {fill(o.label)}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <button onClick={next} className="rounded-full border-[3px] border-ink bg-ink px-8 py-3.5 font-judge text-lg text-white">
                  {step === quiz.length - 1 ? "See my results →" : "Next question →"}
                </button>
              )}
              {msg && (
                <p key={msg + lives} className={`max-w-xl rounded-2xl px-5 py-3 font-semibold md:text-lg ${phase === "right" ? "bg-white text-ink" : "bg-ink text-white"}`}>
                  {msg}
                </p>
              )}
            </>
          )}

          {phase === "lost" && (
            <>
              <p className="font-funky text-[9vw] leading-tight text-ink md:text-[4vw]">Out of lives 💔</p>
              <p className="max-w-md rounded-2xl bg-ink px-5 py-3 font-semibold text-white">{msg}</p>
              <p className="text-ink/70">You reached question {step + 1}. Back to the start, my love. 😌</p>
              <button onClick={start} className="rounded-full border-[3px] border-ink bg-gold px-8 py-3.5 font-judge text-lg shadow-[0_5px_0_#040a2c] active:translate-y-[3px]">
                Try again 💪
              </button>
            </>
          )}

          {phase === "done" && (
            <>
              <p className="font-mega text-[18vw] uppercase leading-none text-royal md:text-[9vw]">100%</p>
              <p className="font-funky text-[7vw] text-ink md:text-[3vw]">You passed the impossible quiz 💙</p>
              <p className="max-w-lg text-ink/70">Results: you know us by heart. I&apos;m officially impressed (and a little scared).</p>
              <button onClick={start} className="rounded-full border-[3px] border-ink bg-white px-6 py-3 font-judge">
                Take it again
              </button>
            </>
          )}
        </div>
      </div>
    </GameShell>
  );
}
