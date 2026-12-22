"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type MatterNS from "matter-js";
import EchoText from "@/components/mv/EchoText";
import { christmas } from "@/content/occasions";

const { gold } = christmas;

type Kind = "bangle" | "coin" | "necklace" | "jhumka" | "ring" | "bar" | "tiara";
type Item = { body: MatterNS.Body; sprite: HTMLCanvasElement; w: number; h: number };

const KINDS: Kind[] = ["bangle", "coin", "coin", "necklace", "jhumka", "ring", "bangle", "coin", "bar", "jhumka", "tiara", "ring"];

/** gold gradient helper */
function goldFill(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, "#8a5a10");
  gr.addColorStop(0.25, "#f5c56b");
  gr.addColorStop(0.45, "#fff1c4");
  gr.addColorStop(0.65, "#e8a93a");
  gr.addColorStop(1, "#7a4a0c");
  return gr;
}

/** Draw one ornament onto its own canvas (once). Size is in CSS px. */
function makeSprite(kind: Kind, w: number, h: number, dpr: number) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * dpr);
  c.height = Math.ceil(h * dpr);
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2;
  g.lineJoin = "round";
  if (kind === "bangle") {
    g.lineWidth = r * 0.34;
    g.strokeStyle = goldFill(g, 0, 0, w, h);
    g.beginPath();
    g.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#fff6dc";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.arc(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, r * 0.05, 0, Math.PI * 2);
      g.fill();
    }
  } else if (kind === "coin") {
    g.fillStyle = goldFill(g, 0, 0, w, h);
    g.beginPath();
    g.arc(cx, cy, r * 0.96, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#a8741e";
    g.lineWidth = r * 0.1;
    g.beginPath();
    g.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#a8741e";
    g.font = `900 ${r * 0.9}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("♥", cx, cy + r * 0.05);
  } else if (kind === "necklace") {
    g.fillStyle = goldFill(g, 0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      g.beginPath();
      g.arc(cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74, r * 0.12, 0, Math.PI * 2);
      g.fill();
    }
    // pendant with a red stone
    g.beginPath();
    g.moveTo(cx, cy + r * 0.62);
    g.quadraticCurveTo(cx + r * 0.3, cy + r * 0.9, cx, cy + r * 1.0);
    g.quadraticCurveTo(cx - r * 0.3, cy + r * 0.9, cx, cy + r * 0.62);
    g.fill();
    g.fillStyle = "#d81b4a";
    g.beginPath();
    g.arc(cx, cy + r * 0.82, r * 0.09, 0, Math.PI * 2);
    g.fill();
  } else if (kind === "jhumka") {
    g.fillStyle = goldFill(g, 0, 0, w, h);
    g.beginPath();
    g.arc(cx, cy - r * 0.62, r * 0.22, 0, Math.PI * 2); // stud
    g.fill();
    g.beginPath(); // bell dome
    g.moveTo(cx - r * 0.7, cy + r * 0.35);
    g.quadraticCurveTo(cx - r * 0.6, cy - r * 0.45, cx, cy - r * 0.45);
    g.quadraticCurveTo(cx + r * 0.6, cy - r * 0.45, cx + r * 0.7, cy + r * 0.35);
    g.closePath();
    g.fill();
    g.fillStyle = "#fff1c4";
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.arc(cx - r * 0.6 + i * r * 0.2, cy + r * 0.55, r * 0.08, 0, Math.PI * 2);
      g.fill();
    }
  } else if (kind === "ring") {
    g.lineWidth = r * 0.24;
    g.strokeStyle = goldFill(g, 0, 0, w, h);
    g.beginPath();
    g.arc(cx, cy + r * 0.15, r * 0.6, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#cfe8ff";
    g.strokeStyle = "#7cc4ff";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(cx - r * 0.32, cy - r * 0.45);
    g.lineTo(cx, cy - r * 0.95);
    g.lineTo(cx + r * 0.32, cy - r * 0.45);
    g.lineTo(cx, cy - r * 0.2);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (kind === "bar") {
    g.fillStyle = goldFill(g, 0, 0, w, h);
    g.beginPath();
    g.moveTo(w * 0.12, 0);
    g.lineTo(w * 0.88, 0);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.fill();
    g.fillStyle = "#8a5a10";
    g.font = `900 ${h * 0.34}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("999.9", cx, cy + 1);
  } else if (kind === "tiara") {
    g.fillStyle = goldFill(g, 0, 0, w, h);
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, h * 0.45);
    g.lineTo(w * 0.2, h * 0.7);
    g.lineTo(w * 0.35, h * 0.1);
    g.lineTo(w * 0.5, h * 0.55);
    g.lineTo(w * 0.65, h * 0.1);
    g.lineTo(w * 0.8, h * 0.7);
    g.lineTo(w, h * 0.45);
    g.lineTo(w, h);
    g.closePath();
    g.fill();
    ["#1f3cff", "#d81b4a", "#1f3cff"].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(w * (0.35 + i * 0.15), h * 0.82, h * 0.1, 0, Math.PI * 2);
      g.fill();
    });
  }
  return c;
}

/**
 * 🪙 "You asked for gold…": dozens of gold ornaments rain down and pile up
 * (Matter.js physics). Grab, drag and throw them with mouse or finger. Touching
 * empty space still scrolls the page on phones.
 */
export default function GoldShower() {
  const root = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const dropMore = useRef<() => void>(() => {});

  useGSAP(
    () => {
      gsap.from(".gs-in", { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const M = (await import("matter-js")).default;
      if (disposed) return;
      const { Engine, Bodies, Body, Composite, Constraint, Query } = M;
      const cv = cvRef.current!;
      const ctx = cv.getContext("2d")!;
      const host = root.current!;
      const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
      const world = engine.world;
      const items: Item[] = [];
      let W = 0;
      let H = 0;
      let dpr = 1;
      let walls: MatterNS.Body[] = [];
      let visible = false;
      let started = false;
      let pending = 0; // items still to drop
      let dropTimer = 0;
      let raf = 0;
      let last = performance.now();
      const phone = () => W < 768;
      const sprites = new Map<string, HTMLCanvasElement>();

      const resize = () => {
        dpr = Math.min(2, window.devicePixelRatio || 1);
        W = host.clientWidth;
        H = host.clientHeight;
        cv.width = W * dpr;
        cv.height = H * dpr;
        if (walls.length) Composite.remove(world, walls);
        const t = 80;
        walls = [
          Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }), // floor
          Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, { isStatic: true }), // left
          Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, { isStatic: true }), // right
          Bodies.rectangle(W / 2, -H * 2.5, W * 3, t, { isStatic: true }), // far-away ceiling
        ];
        Composite.add(world, walls);
      };
      resize();

      const spriteFor = (kind: Kind, w: number, h: number) => {
        const key = `${kind}-${w}-${h}`;
        if (!sprites.has(key)) sprites.set(key, makeSprite(kind, w, h, dpr));
        return sprites.get(key)!;
      };

      const spawn = () => {
        const kind = KINDS[Math.floor(Math.random() * KINDS.length)];
        const k = phone() ? 0.72 : 1;
        let body: MatterNS.Body;
        let w: number;
        let h: number;
        const x = 40 + Math.random() * (W - 80);
        const y = -60 - Math.random() * 120;
        const opts = { restitution: 0.35, friction: 0.35, frictionAir: 0.012, density: 0.002, angle: Math.random() * Math.PI };
        if (kind === "bar" || kind === "tiara") {
          w = Math.round((kind === "bar" ? 78 : 86) * k);
          h = Math.round((kind === "bar" ? 34 : 40) * k);
          body = Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: 6 } });
        } else {
          const r = Math.round({ bangle: 30, coin: 20, necklace: 36, jhumka: 24, ring: 20 }[kind] * k * (0.9 + Math.random() * 0.25));
          w = h = r * 2;
          body = Bodies.circle(x, y, r, opts);
        }
        Body.setVelocity(body, { x: (Math.random() - 0.5) * 4, y: 2 + Math.random() * 3 });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.3);
        Composite.add(world, body);
        items.push({ body, sprite: spriteFor(kind, w, h), w, h });
        // keep it light: cap the pile
        const cap = phone() ? 70 : 130;
        while (items.length > cap) {
          const old = items.shift()!;
          Composite.remove(world, old.body);
        }
      };
      dropMore.current = () => {
        pending += phone() ? 18 : 30;
      };

      // ── grab & throw (mouse + touch). Touch only grabs when it lands on an ornament ──
      let grab: MatterNS.Constraint | null = null;
      const local = (cx: number, cy: number) => {
        const r = cv.getBoundingClientRect();
        return { x: cx - r.left, y: cy - r.top };
      };
      const tryGrab = (p: { x: number; y: number }) => {
        const hit = Query.point(
          items.map((i) => i.body),
          p,
        )[0];
        if (!hit) return false;
        grab = Constraint.create({ pointA: p, bodyB: hit, pointB: { x: p.x - hit.position.x, y: p.y - hit.position.y }, stiffness: 0.12, damping: 0.08, length: 0 });
        Composite.add(world, grab);
        cv.style.cursor = "grabbing";
        return true;
      };
      const move = (p: { x: number; y: number }) => {
        if (grab) grab.pointA = p;
        else if (!("ontouchstart" in window)) {
          const over = Query.point(
            items.map((i) => i.body),
            p,
          ).length;
          cv.style.cursor = over ? "grab" : "default";
        }
      };
      const release = () => {
        if (!grab) return;
        Composite.remove(world, grab);
        grab = null;
        cv.style.cursor = "grab";
      };
      const md = (e: MouseEvent) => tryGrab(local(e.clientX, e.clientY));
      const mm = (e: MouseEvent) => move(local(e.clientX, e.clientY));
      const ts = (e: TouchEvent) => {
        const t = e.touches[0];
        if (t && tryGrab(local(t.clientX, t.clientY))) e.preventDefault(); // only block scrolling when holding gold
      };
      const tm = (e: TouchEvent) => {
        if (!grab) return;
        e.preventDefault();
        const t = e.touches[0];
        if (t) move(local(t.clientX, t.clientY));
      };
      cv.addEventListener("mousedown", md);
      window.addEventListener("mousemove", mm);
      window.addEventListener("mouseup", release);
      cv.addEventListener("touchstart", ts, { passive: false });
      cv.addEventListener("touchmove", tm, { passive: false });
      window.addEventListener("touchend", release);
      window.addEventListener("touchcancel", release);

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !started) {
          started = true;
          pending = phone() ? 46 : 80;
        }
      });
      io.observe(host);
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(32, now - last);
        last = now;
        if (!visible) return;
        // drip-feed the drop so it pours instead of appearing all at once
        dropTimer += dt;
        while (pending > 0 && dropTimer > 45) {
          dropTimer -= 45;
          pending--;
          spawn();
        }
        Engine.update(engine, Math.min(dt, 16.7));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        for (const it of items) {
          const { x, y } = it.body.position;
          if (y > H + 200) continue;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(it.body.angle);
          ctx.drawImage(it.sprite, -it.w / 2, -it.h / 2, it.w, it.h);
          ctx.restore();
        }
      };
      raf = requestAnimationFrame(loop);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        cv.removeEventListener("mousedown", md);
        window.removeEventListener("mousemove", mm);
        window.removeEventListener("mouseup", release);
        cv.removeEventListener("touchstart", ts);
        cv.removeEventListener("touchmove", tm);
        window.removeEventListener("touchend", release);
        window.removeEventListener("touchcancel", release);
        Composite.clear(world, false);
        Engine.clear(engine);
      };
    })();
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <section ref={root} className="relative h-svh w-full overflow-hidden bg-[radial-gradient(80%_60%_at_50%_100%,#5a3d0c_0%,#1a1306_45%,#040a2c_100%)] text-powder">
      {/* warm glow on the floor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-[radial-gradient(60%_80%_at_50%_100%,rgba(245,197,107,0.35),transparent_70%)]" />
      <canvas ref={cvRef} className="absolute inset-0 h-full w-full" aria-label="Gold ornaments you can grab and throw" />
      <div className="pointer-events-none absolute inset-x-0 top-[12vh] px-[5vw] text-center">
        <p className="gs-in text-xs font-semibold uppercase tracking-[0.3em] text-gold md:text-sm">{gold.kicker}</p>
        <h2 className="gs-in mt-3 font-judge text-[14vw] leading-[0.9] md:text-[7vw]">
          <EchoText colors={["#f5c56b", "#7a4a0c"]}>{gold.title[0]}</EchoText> <span className="gold-shine">{gold.title[1]}</span>
        </h2>
        <p className="gs-in mx-auto mt-4 max-w-md text-sm text-ice/80 md:text-lg">{gold.sub}</p>
      </div>
      <button
        onClick={() => dropMore.current()}
        className="gs-in absolute bottom-[4vh] right-[5vw] z-10 rounded-full border-[3px] border-ink bg-gold px-5 py-2.5 font-judge text-sm text-ink shadow-[0_4px_0_#040a2c] transition active:translate-y-[3px] md:text-base"
      >
        {gold.more}
      </button>
    </section>
  );
}
