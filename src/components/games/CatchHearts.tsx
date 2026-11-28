"use client";

import { useEffect, useRef, useState } from "react";
import { useLoveProgress } from "@/context/LoveProgress";
import GameShell from "./GameShell";

const GOAL = 12;
const LINES = [
  "you're my favourite notification",
  "caught you looking 👀",
  "certified cutie",
  "my heart > your heart (jk, same heart)",
  "Bujjukutty mode: activated",
  "10/10 would fall for you again",
  "stop being so cute, it's distracting",
  "that one was extra love",
];

type Drop = { x: number; y: number; v: number; bad: boolean; size: number; wob: number };

export default function CatchHearts() {
  const { pieces, win } = useLoveProgress();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "playing" | "won">("idle");
  const [score, setScore] = useState(0);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (state !== "playing") return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const jar = { x: W / 2, target: W / 2, w: Math.max(90, W * 0.09) };
    const drops: Drop[] = [];
    let local = 0;
    let lastSpawn = 0;
    let raf = 0;
    let prev = performance.now();
    let lineIdx = 0;

    const makeSprite = (emoji: string) => {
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
    const spriteGood = makeSprite("💙");
    const spriteBad = makeSprite("💔");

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
      // glass cup
      const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, "rgba(124,196,255,0.35)");
      g.addColorStop(0.5, "rgba(255,255,255,0.55)");
      g.addColorStop(1, "rgba(124,196,255,0.35)");
      ctx.fillStyle = g;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(-w / 2 + 10, 56);
      ctx.quadraticCurveTo(0, 66, w / 2 - 10, 56);
      ctx.lineTo(w / 2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1f3cff";
      ctx.font = "700 14px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("A ♥", 0, 36);
      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      ctx.clearRect(0, 0, W, H);

      // spawn faster as score climbs
      if (now - lastSpawn > Math.max(380, 900 - local * 40)) {
        lastSpawn = now;
        drops.push({
          x: 30 + Math.random() * (W - 60),
          y: -30,
          v: 140 + Math.random() * 120 + local * 10,
          bad: Math.random() < 0.18,
          size: 30 + Math.random() * 14,
          wob: Math.random() * Math.PI * 2,
        });
      }

      jar.x += (jar.target - jar.x) * Math.min(1, dt * 14);

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.v * dt;
        d.wob += dt * 3;
        const x = d.x + Math.sin(d.wob) * 10;
        // stamp pre-rendered sprite (emoji text rendering per frame is slow on phones)
        ctx.drawImage(d.bad ? spriteBad : spriteGood, x - d.size / 2, d.y - d.size * 0.85, d.size, d.size);

        const caught = d.y > H - 80 && d.y < H - 20 && Math.abs(x - jar.x) < jar.w / 2;
        if (caught) {
          drops.splice(i, 1);
          if (d.bad) {
            local = Math.max(0, local - 1);
            setToast("Hey!! That's not my heart 😤 (-1)");
          } else {
            local += 1;
            setToast(LINES[lineIdx++ % LINES.length]);
          }
          setScore(local);
          if (local >= GOAL) {
            setState("won");
            win(0);
            return;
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

  const alreadyWon = pieces[0] && state !== "playing";

  return (
    <GameShell
      id="game-catch"
      piece={0}
      chapter="Chapter 04"
      title="Catch my heart"
      subtitle={`Catch ${GOAL} blue hearts in the jar. Dodge the broken ones, those aren't mine. Move with your finger or mouse.`}
    >
      <div className="glass relative h-[70vh] w-full overflow-hidden rounded-4xl" style={{ background: "linear-gradient(180deg,#0a1a5c 0%,#1f3cff 120%)" }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ touchAction: state === "playing" ? "none" : "auto" }} />

        {/* score */}
        <div className="pointer-events-none absolute left-5 top-5 font-mega text-5xl text-white md:text-7xl">
          {score}
          <span className="text-sky">/{GOAL}</span>
        </div>
        {state === "playing" && toast && (
          <div key={toast + score} className="pointer-events-none absolute right-5 top-6 max-w-[60%] animate-bounce rounded-full bg-white/90 px-4 py-2 text-right text-sm font-semibold text-ink md:text-base">
            {toast}
          </div>
        )}

        {state !== "playing" && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="flex flex-col items-center gap-5">
              <p className="font-funky text-[9vw] leading-tight text-white md:text-[3.5vw]">
                {state === "won" || alreadyWon ? "You caught my heart! 💙" : "Ready, Chellakutty?"}
              </p>
              {(state === "won" || alreadyWon) && <p className="text-ice/80">(you had it the whole time, honestly)</p>}
              <button
                onClick={() => {
                  setScore(0);
                  setToast("");
                  setState("playing");
                }}
                className="rounded-full bg-white px-8 py-4 text-lg font-bold text-royal transition hover:scale-105"
              >
                {state === "won" || alreadyWon ? "Play again" : "Start ✨"}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
