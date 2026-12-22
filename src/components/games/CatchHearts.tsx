"use client";

import { useEffect, useRef, useState } from "react";
import { useLoveProgress } from "@/context/LoveProgress";
import GameShell from "./GameShell";

const GOAL = 20;
const LIVES = 3;
const LINES = [
  "you're my favourite notification",
  "caught you looking 👀",
  "certified cutie",
  "Bujjukutty mode: activated",
  "10/10 would fall for you again",
  "stop being so cute, it's distracting",
  "that one was extra love",
  "okay show-off 😤",
];

// good: plain blue heart · gold: rare, fast, +3 · bad: broken heart (-1 life)
// sneaky: looks blue, then cracks into a broken heart halfway down
type Kind = "good" | "gold" | "bad" | "sneaky";
type Drop = { x: number; y: number; v: number; kind: Kind; size: number; wob: number; amp: number; turnAt: number; turned: boolean };
type State = "idle" | "playing" | "won" | "lost";

/**
 * Catch my heart, hard mode: 3 lives, a 20-heart goal, golden hearts worth
 * +3, sneaky hearts that crack mid-fall, a jar that shrinks as you score and
 * hearts that zig-zag harder the better you get.
 */
export default function CatchHearts() {
  const { pieces, win } = useLoveProgress();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<State>("idle");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (state !== "playing") return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const baseW = Math.max(96, W * 0.1);
    const jar = { x: W / 2, target: W / 2, w: baseW };
    const drops: Drop[] = [];
    let local = 0;
    let hearts = LIVES;
    let lastSpawn = 0;
    let raf = 0;
    let prev = performance.now();
    let lineIdx = 0;
    let flash = 0; // red flash when hit

    const sprite = (emoji: string) => {
      const c = document.createElement("canvas");
      const px = 64 * dpr;
      c.width = c.height = px;
      const g = c.getContext("2d")!;
      g.font = `${px * 0.8}px serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(emoji, px / 2, px / 2 + px * 0.05);
      return c;
    };
    const S = { good: sprite("💙"), bad: sprite("💔"), gold: sprite("💛") };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      jar.target = e.clientX - r.left;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onMove);

    const drawJar = () => {
      const y = H - 70;
      const w = jar.w;
      ctx.save();
      ctx.translate(jar.x, y);
      const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, "rgba(124,196,255,0.35)");
      g.addColorStop(0.5, "rgba(255,255,255,0.6)");
      g.addColorStop(1, "rgba(124,196,255,0.35)");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(-w / 2 + 10, 56);
      ctx.quadraticCurveTo(0, 66, w / 2 - 10, 56);
      ctx.lineTo(w / 2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1f3cff";
      ctx.font = "900 14px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("A ♥", 0, 36);
      ctx.restore();
    };

    const spawn = (now: number) => {
      const lvl = local / GOAL; // 0 → 1
      const r = Math.random();
      const kind: Kind = r < 0.06 ? "gold" : r < 0.06 + 0.16 + lvl * 0.1 ? "bad" : r < 0.36 + lvl * 0.12 ? "sneaky" : "good";
      drops.push({
        x: 30 + Math.random() * (W - 60),
        y: -30,
        v: (kind === "gold" ? 330 : 160) + Math.random() * 120 + local * 12,
        kind,
        size: kind === "gold" ? 34 : 30 + Math.random() * 12,
        wob: Math.random() * Math.PI * 2,
        amp: 8 + lvl * 46 + Math.random() * 10, // zig-zags harder as you improve
        turnAt: H * (0.35 + Math.random() * 0.3),
        turned: false,
      });
      lastSpawn = now;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      ctx.clearRect(0, 0, W, H);
      if (flash > 0) {
        ctx.fillStyle = `rgba(255,60,90,${flash * 0.35})`;
        ctx.fillRect(0, 0, W, H);
        flash = Math.max(0, flash - dt * 2.5);
      }

      if (now - lastSpawn > Math.max(300, 820 - local * 26)) spawn(now);
      // jar shrinks as you score (down to 65%)
      jar.w = baseW * (1 - (local / GOAL) * 0.35);
      jar.x += (jar.target - jar.x) * Math.min(1, dt * 14);

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.v * dt;
        d.wob += dt * (3 + local * 0.08);
        if (d.kind === "sneaky" && !d.turned && d.y > d.turnAt) d.turned = true;
        const x = d.x + Math.sin(d.wob) * d.amp;
        const isBad = d.kind === "bad" || (d.kind === "sneaky" && d.turned);
        const img = d.kind === "gold" ? S.gold : isBad ? S.bad : S.good;
        // sneaky hearts wobble a little just before they crack (a fair warning)
        const shake = d.kind === "sneaky" && !d.turned && d.y > d.turnAt - 60 ? Math.sin(now / 30) * 3 : 0;
        ctx.drawImage(img, x - d.size / 2 + shake, d.y - d.size * 0.85, d.size, d.size);

        const caught = d.y > H - 80 && d.y < H - 20 && Math.abs(x - jar.x) < jar.w / 2;
        if (caught) {
          drops.splice(i, 1);
          if (isBad) {
            hearts -= 1;
            flash = 1;
            navigator.vibrate?.(80);
            setLives(hearts);
            setToast(hearts > 0 ? "Hey!! That's not my heart 😤" : "Noooo 💔");
            if (hearts <= 0) {
              setState("lost");
              return;
            }
          } else {
            local = Math.min(GOAL, local + (d.kind === "gold" ? 3 : 1));
            setToast(d.kind === "gold" ? "GOLDEN HEART! +3 ✨" : LINES[lineIdx++ % LINES.length]);
            setScore(local);
            if (local >= GOAL) {
              setState("won");
              win(0);
              return;
            }
          }
        } else if (d.y > H + 40) drops.splice(i, 1);
      }
      drawJar();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
    };
  }, [state, win]);

  const alreadyWon = pieces[0] && state === "idle";
  const start = () => {
    setScore(0);
    setLives(LIVES);
    setToast("");
    setState("playing");
  };

  return (
    <GameShell
      id="game-catch"
      piece={0}
      chapter="Chapter 04"
      title="Catch my heart"
      subtitle={`Hard mode: catch ${GOAL} hearts with only ${LIVES} lives. 💛 = +3. Careful: some 💙 crack into 💔 halfway down.`}
    >
      <div className="relative h-[70vh] w-full overflow-hidden rounded-[1.2rem]" style={{ background: "linear-gradient(180deg,#0a1a5c 0%,#1f3cff 120%)" }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ touchAction: state === "playing" ? "none" : "auto" }} />

        <div className="pointer-events-none absolute left-5 top-5 font-mega text-5xl text-white md:text-7xl">
          {score}
          <span className="text-sky">/{GOAL}</span>
        </div>
        <div className="pointer-events-none absolute left-5 top-[4.6rem] flex gap-1 text-2xl md:top-24 md:text-3xl" aria-label={`${lives} lives left`}>
          {Array.from({ length: LIVES }, (_, i) => (
            <span key={i} className={i < lives ? "" : "opacity-25 grayscale"}>
              ❤️
            </span>
          ))}
        </div>
        {state === "playing" && toast && (
          <div key={toast + score + lives} className="pointer-events-none absolute right-5 top-6 max-w-[55%] animate-bounce rounded-full bg-white/90 px-4 py-2 text-right text-sm font-semibold text-ink md:text-base">
            {toast}
          </div>
        )}

        {state !== "playing" && (
          <div className="absolute inset-0 grid place-items-center bg-ink/30 p-6 text-center">
            <div className="flex flex-col items-center gap-4">
              <p className="font-funky text-[9vw] leading-tight text-white md:text-[3.5vw]">
                {state === "won" || alreadyWon ? "You caught my heart! 💙" : state === "lost" ? "Out of lives 💔" : "Ready, Chellakutty?"}
              </p>
              <p className="max-w-sm text-ice/80">
                {state === "won" || alreadyWon
                  ? "(you had it the whole time, honestly)"
                  : state === "lost"
                    ? `You got ${score}/${GOAL}. My heart is still waiting… try again?`
                    : "This one is not easy. I believe in you though. 😌"}
              </p>
              <button onClick={start} className="rounded-full border-[3px] border-ink bg-gold px-8 py-3.5 font-judge text-lg text-ink shadow-[0_5px_0_#040a2c] transition active:translate-y-[3px]">
                {state === "won" || alreadyWon ? "Play again" : state === "lost" ? "Try again 💪" : "Start ✨"}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
