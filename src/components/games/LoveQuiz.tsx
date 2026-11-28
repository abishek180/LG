"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useLoveProgress } from "@/context/LoveProgress";
import { quiz, type QuizOption } from "@/content/love";
import GameShell from "./GameShell";

function RunawayButton({ label, arena }: { label: string; arena: React.RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [dodges, setDodges] = useState(0);
  const taunts = ["No", "nope 😝", "try harder", "can't catch me", "LOL no", "give up 💙"];

  const flee = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const btn = ref.current!;
    const box = arena.current!.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const x = gsap.utils.random(-box.width / 2 + b.width, box.width / 2 - b.width);
    const y = gsap.utils.random(-box.height / 3, box.height / 3);
    gsap.to(btn, { x, y, rotate: gsap.utils.random(-20, 20), duration: 0.35, ease: "back.out(2)" });
    setDodges((d) => d + 1);
  };

  return (
    <button
      ref={ref}
      onPointerEnter={flee}
      onPointerDown={flee}
      onClick={flee}
      className="relative z-10 rounded-full border-2 border-ink/20 bg-white px-7 py-4 text-lg font-semibold text-ink/60"
    >
      {dodges ? taunts[dodges % taunts.length] : label}
    </button>
  );
}

export default function LoveQuiz() {
  const { pieces, win } = useLoveProgress();
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<QuizOption | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const arena = useRef<HTMLDivElement>(null);
  const done = step >= quiz.length;

  const choose = (o: QuizOption) => {
    setAnswer(o);
    if (!o.correct) gsap.fromTo(card.current, { x: -12 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.2)" });
  };

  const next = () => {
    gsap.to(card.current, {
      xPercent: -8,
      opacity: 0,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => {
        const n = step + 1;
        setStep(n);
        setAnswer(null);
        if (n >= quiz.length) win(1);
        gsap.fromTo(card.current, { xPercent: 8, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.4, ease: "power3.out" });
      },
    });
  };

  const q = quiz[Math.min(step, quiz.length - 1)];

  return (
    <GameShell
      id="game-quiz"
      piece={1}
      chapter="Chapter 05"
      title="The very serious quiz"
      subtitle="5 extremely difficult questions about us. Think carefully. Your heart piece depends on it. 🧐"
      theme="light"
    >
      <div ref={arena} className="relative grid min-h-[70vh] w-full place-items-center overflow-hidden rounded-4xl bg-[linear-gradient(135deg,#dbeaff,#a9c8ff_50%,#7cc4ff)] p-6 md:p-12">
        {/* progress */}
        <div className="absolute left-6 right-6 top-6 flex gap-2">
          {quiz.map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < step ? "bg-royal" : "bg-white/60"}`} />
          ))}
        </div>

        <div ref={card} className="flex w-full flex-col items-center gap-8 text-center">
          {done || (pieces[1] && step === 0 && !answer) ? (
            <>
              <p className="font-mega text-[18vw] uppercase leading-none text-royal md:text-[9vw]">100%</p>
              <p className="font-funky text-[7vw] text-ink md:text-[3vw]">You passed with flying colours 💙</p>
              <p className="max-w-lg text-ink/70">Results: you love me, I&apos;m your baby, and we&apos;re stuck together forever. Scientifically proven.</p>
              <button onClick={() => { setStep(0); setAnswer(null); }} className="rounded-full bg-ink px-6 py-3 font-semibold text-white">
                Take it again
              </button>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-royal">Question {step + 1}</p>
              <h3 className="max-w-[18ch] font-funky text-[10vw] leading-[1.05] text-ink md:text-[5vw]">{q.q}</h3>

              {!answer?.correct && (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {q.options.map((o, i) =>
                    o.runaway ? (
                      <RunawayButton key={`${step}-${i}`} label={o.label} arena={arena} />
                    ) : (
                      <button
                        key={`${step}-${i}`}
                        onClick={() => choose(o)}
                        className="rounded-full bg-royal px-7 py-4 text-lg font-semibold text-white shadow-[0_14px_40px_-12px_#1f3cff] transition hover:-translate-y-1 hover:scale-105"
                      >
                        {o.label}
                      </button>
                    ),
                  )}
                </div>
              )}

              {answer && (
                <div className="flex flex-col items-center gap-5">
                  <p className={`max-w-xl rounded-3xl px-6 py-4 text-lg font-semibold md:text-2xl ${answer.correct ? "bg-white text-ink" : "bg-ink text-white"}`}>
                    {answer.reply}
                  </p>
                  {answer.correct && (
                    <button onClick={next} className="rounded-full bg-ink px-8 py-4 text-lg font-bold text-white transition hover:scale-105">
                      {step === quiz.length - 1 ? "See my results →" : "Next question →"}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </GameShell>
  );
}
