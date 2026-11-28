"use client";

import { useState } from "react";
import { useLoveProgress } from "@/context/LoveProgress";
import GameShell from "./GameShell";

const PAIRS: { icon: string; line: string }[] = [
  { icon: "💙", line: "My heart: officially yours" },
  { icon: "👀", line: "Your eyes: my biggest weakness" },
  { icon: "💍", line: "Spoiler alert 🤫" },
  { icon: "🧸", line: "Me, your baby, reporting for cuddles" },
  { icon: "🍫", line: "Sweet, but not sweeter than you" },
  { icon: "👑", line: "Luxury life for my queen. Promise." },
];

type Card = { id: number; pair: number; flipped: boolean; matched: boolean };

const fresh = (): Card[] =>
  PAIRS.flatMap((_, p) => [
    { id: p * 2, pair: p, flipped: false, matched: false },
    { id: p * 2 + 1, pair: p, flipped: false, matched: false },
  ]);

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

// Fixed first scramble so server & client markup match; "Play again" reshuffles randomly.
const FIRST_ORDER = [7, 2, 10, 4, 0, 9, 5, 11, 1, 6, 3, 8];
const initial = (): Card[] => {
  const base = fresh();
  return FIRST_ORDER.map((i) => base[i]);
};

export default function MemoryMatch() {
  const { win } = useLoveProgress();
  const [cards, setCards] = useState<Card[]>(initial);
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState("Find the pairs. Easy for a genius like you.");
  const allMatched = cards.every((c) => c.matched);
  const line = allMatched ? "All matched! Just like us. 💙" : hint;

  const restart = () => {
    setCards(shuffle(fresh()));
    setOpen([]);
    setMoves(0);
    setHint("Find the pairs. Easy for a genius like you.");
  };

  const flip = (idx: number) => {
    const c = cards[idx];
    if (c.flipped || c.matched || open.length === 2) return;
    const nextOpen = [...open, idx];
    setCards((cs) => cs.map((x, i) => (i === idx ? { ...x, flipped: true } : x)));
    setOpen(nextOpen);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextOpen;
      if (cards[a].pair === cards[b].pair) {
        setHint(PAIRS[cards[a].pair].line);
        const finished = cards.every((x, i) => x.matched || i === a || i === b);
        setTimeout(() => {
          setCards((cs) => cs.map((x, i) => (i === a || i === b ? { ...x, matched: true } : x)));
          setOpen([]);
          if (finished) win(2);
        }, 450);
      } else {
        setTimeout(() => {
          setCards((cs) => cs.map((x, i) => (i === a || i === b ? { ...x, flipped: false } : x)));
          setOpen([]);
        }, 850);
      }
    }
  };

  return (
    <GameShell
      id="game-memory"
      piece={2}
      chapter="Chapter 06"
      title="Match our things"
      subtitle="Flip the cards, find the pairs. Every pair has a little secret. Last heart piece, darling!"
    >
      <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 md:gap-4">
          {cards.map((c, i) => (
            <button
              key={c.id}
              onClick={() => flip(i)}
              aria-label={c.flipped || c.matched ? PAIRS[c.pair].icon : "Hidden card"}
              className="group aspect-[4/5] [perspective:1000px]"
            >
              <div
                className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
                  c.flipped || c.matched ? "[transform:rotateY(180deg)]" : "group-hover:[transform:rotateY(12deg)]"
                }`}
              >
                {/* back */}
                <div className="absolute inset-0 grid place-items-center rounded-2xl bg-[linear-gradient(135deg,#1f3cff,#0a1a5c)] [backface-visibility:hidden] md:rounded-3xl">
                  <span className="font-funky text-3xl text-sky/80 md:text-5xl">A♥</span>
                </div>
                {/* front */}
                <div
                  className={`absolute inset-0 grid place-items-center rounded-2xl border border-white/25 bg-[linear-gradient(140deg,rgba(255,255,255,0.22),rgba(255,255,255,0.06))] text-5xl [backface-visibility:hidden] [transform:rotateY(180deg)] md:rounded-3xl md:text-7xl ${
                    c.matched ? "ring-4 ring-sky" : ""
                  }`}
                >
                  {PAIRS[c.pair].icon}
                </div>
              </div>
            </button>
          ))}
        </div>

        <aside className="glass flex flex-col gap-5 rounded-[28px] p-6 md:w-[26vw] md:p-8">
          <div className="flex items-end justify-between">
            <span className="text-xs uppercase tracking-[0.35em] text-sky">Moves</span>
            <span className="font-mega text-6xl leading-none">{moves}</span>
          </div>
          <p className="min-h-[3.5em] font-funky text-2xl leading-snug md:text-3xl">{line}</p>
          {allMatched && (
            <button onClick={restart} className="rounded-full bg-white px-6 py-3 font-bold text-royal">
              Play again
            </button>
          )}
        </aside>
      </div>
    </GameShell>
  );
}
