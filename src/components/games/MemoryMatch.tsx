"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useLoveProgress } from "@/context/LoveProgress";
import GameShell from "./GameShell";

const PAIRS: { icon: string; line: string }[] = [
  { icon: "💙", line: "My heart: officially yours" },
  { icon: "👀", line: "Your eyes: my biggest weakness" },
  { icon: "💍", line: "Spoiler alert 🤫" },
  { icon: "🧸", line: "Me, your baby, reporting for cuddles" },
  { icon: "🍫", line: "Sweet, but not sweeter than you" },
  { icon: "👑", line: "Luxury life for my queen. Promise." },
  { icon: "🏎️", line: "Five Hot Wheels. Still in the box." },
  { icon: "🍦", line: "Our ice-cream date, part two soon?" },
];
const MOVES = 24;
const SHUFFLE_EVERY = 3; // misses in a row before the board shuffles
const PEEK_MS = 2500;

type Card = { id: number; pair: number; flipped: boolean; matched: boolean };
type State = "idle" | "peek" | "playing" | "won" | "lost";

const fresh = (): Card[] => PAIRS.flatMap((_, p) => [0, 1].map((k) => ({ id: p * 2 + k, pair: p, flipped: false, matched: false })));
const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
// fixed first layout so server & client markup match
const FIRST = [7, 2, 10, 4, 15, 0, 9, 13, 5, 11, 1, 14, 6, 3, 12, 8];
const initial = (): Card[] => {
  const base = fresh();
  return FIRST.map((i) => base[i]);
};

/**
 * Tricky memory: 8 pairs, a 2.5 s peek, then a move limit. Back-to-back
 * matches earn +2 moves, and every 3 misses in a row the unmatched cards
 * shuffle around. Run out of moves and it's a new board.
 */
export default function MemoryMatch() {
  const { pieces, win } = useLoveProgress();
  const grid = useRef<HTMLDivElement>(null);
  const [cards, setCards] = useState<Card[]>(initial);
  const [open, setOpen] = useState<number[]>([]);
  const [left, setLeft] = useState(MOVES);
  const [streak, setStreak] = useState(0);
  const [misses, setMisses] = useState(0);
  const [state, setState] = useState<State>("idle");
  const [line, setLine] = useState("Remember fast. The board doesn't stay still. 😏");

  const start = () => {
    const deck = shuffle(fresh()).map((c) => ({ ...c, flipped: true }));
    setCards(deck);
    setOpen([]);
    setLeft(MOVES);
    setStreak(0);
    setMisses(0);
    setState("peek");
    setLine("Peek! Memorise everything… 👀");
    setTimeout(() => {
      setCards((cs) => cs.map((c) => ({ ...c, flipped: false })));
      setState("playing");
      setLine("Go! You have 24 moves.");
    }, PEEK_MS);
  };

  // unmatched cards trade places (animated)
  const scramble = () => {
    const el = grid.current;
    setLine("Uh oh… the cards are shuffling! 🌀");
    gsap.to(el?.querySelectorAll(".mm-free") ?? [], { scale: 0.6, rotate: () => gsap.utils.random(-30, 30), duration: 0.25, yoyo: true, repeat: 1, ease: "power2.in" });
    setTimeout(() => {
      setCards((cs) => {
        const free = cs.map((c, i) => (c.matched ? -1 : i)).filter((i) => i >= 0);
        const moved = shuffle(free.map((i) => cs[i]));
        const next = [...cs];
        free.forEach((slot, k) => (next[slot] = moved[k]));
        return next;
      });
    }, 260);
  };

  const flip = (idx: number) => {
    if (state !== "playing") return;
    const c = cards[idx];
    if (c.flipped || c.matched || open.length === 2) return;
    const nextOpen = [...open, idx];
    setCards((cs) => cs.map((x, i) => (i === idx ? { ...x, flipped: true } : x)));
    setOpen(nextOpen);
    if (nextOpen.length < 2) return;

    const [a, b] = nextOpen;
    const movesLeft = left - 1;
    if (cards[a].pair === cards[b].pair) {
      const s = streak + 1;
      const bonus = s >= 2 ? 2 : 0;
      setStreak(s);
      setMisses(0);
      setLeft(movesLeft + bonus);
      setLine(PAIRS[cards[a].pair].line + (bonus ? `  🔥 Combo! +${bonus} moves` : ""));
      const finished = cards.every((x, i) => x.matched || i === a || i === b);
      setTimeout(() => {
        setCards((cs) => cs.map((x, i) => (i === a || i === b ? { ...x, matched: true } : x)));
        setOpen([]);
        if (finished) {
          setState("won");
          setLine("All matched! Just like us. 💙");
          win(2);
        }
      }, 400);
    } else {
      const m = misses + 1;
      setStreak(0);
      setMisses(m % SHUFFLE_EVERY);
      setLeft(movesLeft);
      if (movesLeft <= 0) setLine("Last move gone… 😢");
      setTimeout(() => {
        setCards((cs) => cs.map((x, i) => (i === a || i === b ? { ...x, flipped: false } : x)));
        setOpen([]);
        if (movesLeft <= 0) {
          setState("lost");
          setLine("Out of moves! So close. Try a new board? 💪");
        } else if (m >= SHUFFLE_EVERY) scramble();
      }, 750);
    }
  };

  const showWon = state === "won" || (pieces[2] && state === "idle");

  return (
    <GameShell
      id="game-memory"
      piece={2}
      chapter="Chapter 06"
      title="Match our things"
      subtitle={`8 pairs, ${MOVES} moves, one quick peek. Miss ${SHUFFLE_EVERY} in a row and the cards shuffle. Back-to-back matches give bonus moves.`}
    >
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div ref={grid} className="relative mx-auto grid w-full grid-cols-4 gap-2 sm:gap-3 md:w-[min(52vw,68vh)] md:gap-3">
          {cards.map((c, i) => (
            <button
              key={c.id}
              onClick={() => flip(i)}
              aria-label={c.flipped || c.matched ? PAIRS[c.pair].icon : "Hidden card"}
              className={`group aspect-square [perspective:900px] ${c.matched ? "" : "mm-free"}`}
            >
              <div className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${c.flipped || c.matched ? "[transform:rotateY(180deg)]" : "group-hover:[transform:rotateY(12deg)]"}`}>
                <div className="absolute inset-0 grid place-items-center rounded-xl border-[3px] border-white/20 bg-[linear-gradient(135deg,#1f3cff,#0a1a5c)] [backface-visibility:hidden] md:rounded-2xl">
                  <span className="font-funky text-xl text-sky/80 md:text-3xl">A♥</span>
                </div>
                <div className={`absolute inset-0 grid place-items-center rounded-xl border-[3px] bg-white text-3xl [backface-visibility:hidden] [transform:rotateY(180deg)] md:rounded-2xl md:text-5xl ${c.matched ? "border-gold bg-champagne" : "border-white/40"}`}>
                  {PAIRS[c.pair].icon}
                </div>
              </div>
            </button>
          ))}
          {(state === "idle" || state === "lost") && !showWon && (
            <div className="absolute inset-0 grid place-items-center rounded-2xl bg-ink/60 backdrop-blur-[2px]">
              <button onClick={start} className="rounded-full border-[3px] border-ink bg-gold px-8 py-3.5 font-judge text-lg text-ink shadow-[0_5px_0_#040a2c] active:translate-y-[3px]">
                {state === "lost" ? "New board 🔄" : "Start (peek 2.5s) 👀"}
              </button>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-4 rounded-[1.4rem] border-[3px] border-white/20 bg-white/5 p-6 md:w-[24vw] md:p-7">
          <div className="flex items-end justify-between">
            <span className="text-xs uppercase tracking-[0.3em] text-sky">Moves left</span>
            <span className={`font-mega text-6xl leading-none ${left <= 5 && state === "playing" ? "text-[#ff5c7a]" : ""}`}>{left}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-ice/70">
            <span>Shuffle in</span>
            <span className="font-judge text-gold">{state === "playing" ? `${SHUFFLE_EVERY - misses} miss${SHUFFLE_EVERY - misses > 1 ? "es" : ""}` : "-"}</span>
          </div>
          <p className="min-h-[3.5em] font-funky text-xl leading-snug md:text-2xl">{showWon ? "All matched! Just like us. 💙" : line}</p>
          {showWon && (
            <button onClick={start} className="rounded-full bg-white px-6 py-3 font-bold text-royal">
              Play again
            </button>
          )}
        </aside>
      </div>
    </GameShell>
  );
}
