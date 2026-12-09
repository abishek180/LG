/**
 * Lightweight 2D fireworks on a transparent canvas.
 * - rockets that rise and burst
 * - bursts at a point
 * - sparks that fly in and assemble into words
 * The animation loop only runs while particles are alive.
 */
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  mode: "spark" | "rocket" | "text";
  tx?: number;
  ty?: number;
  hold?: number;
  burstColors?: string[];
};

export const GOLD = ["#ffd36b", "#ffe6ad", "#f5c56b", "#fff6dc"];
export const BLUE = ["#7cc4ff", "#4da3ff", "#dbeaff", "#a9b4ff"];
export const MIX = [...GOLD, ...BLUE, "#ffffff"];

const pick = <T,>(a: T[]) => a[(Math.random() * a.length) | 0];

export class Fireworks {
  private ctx: CanvasRenderingContext2D;
  private ps: Particle[] = [];
  private raf = 0;
  private last = 0;
  private dpr = 1;
  private ro: ResizeObserver;
  w = 0;
  h = 0;
  private lite: boolean;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.lite = window.matchMedia("(max-width: 768px)").matches;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
  }

  private resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, this.lite ? 1.5 : 2);
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    this.canvas.width = this.w * this.dpr;
    this.canvas.height = this.h * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /** Rocket from the bottom that bursts at (x, y). */
  rocket(x: number, y: number, colors = MIX) {
    const sx = x + (Math.random() - 0.5) * 60;
    const t = 0.9;
    this.ps.push({
      x: sx,
      y: this.h + 10,
      vx: (x - sx) / t,
      vy: (y - this.h - 10) / t,
      life: 0,
      max: t,
      color: "#fff6dc",
      size: 2.2,
      mode: "rocket",
      burstColors: colors,
    });
    this.run();
  }

  burst(x: number, y: number, colors = MIX, count = this.lite ? 60 : 110) {
    const ring = Math.random() < 0.35;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
      const sp = ring ? 210 : 60 + Math.random() * 230;
      this.ps.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0,
        max: 1.1 + Math.random() * 0.9,
        color: pick(colors),
        size: 1.4 + Math.random() * 1.8,
        mode: "spark",
      });
    }
    this.run();
  }

  /** Sparks fly up and assemble into the given lines of text, then fall. */
  text(lines: string[], font: string, colors = GOLD, holdSec = 3.2) {
    const off = document.createElement("canvas");
    off.width = this.w;
    off.height = this.h;
    const g = off.getContext("2d")!;
    const size = Math.min(this.w / (Math.max(...lines.map((l) => l.length)) * 0.62), this.h / (lines.length * 1.25));
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `${size}px ${font}`;
    const lh = size * 1.05;
    const top = this.h * 0.45 - ((lines.length - 1) * lh) / 2;
    lines.forEach((l, i) => g.fillText(l, this.w / 2, top + i * lh));

    const gap = this.lite ? 5 : 6;
    const data = g.getImageData(0, 0, this.w, this.h).data;
    const pts: [number, number][] = [];
    for (let y = 0; y < this.h; y += gap)
      for (let x = 0; x < this.w; x += gap) if (data[(y * this.w + x) * 4 + 3] > 128) pts.push([x, y]);

    const cap = this.lite ? 1400 : 2600;
    const step = Math.max(1, Math.ceil(pts.length / cap));
    for (let i = 0; i < pts.length; i += step) {
      const [tx, ty] = pts[i];
      this.ps.push({
        x: this.w / 2 + (Math.random() - 0.5) * 80,
        y: this.h + 20,
        vx: 0,
        vy: 0,
        life: 0,
        max: holdSec + 2.2,
        color: pick(colors),
        size: gap * 0.42,
        mode: "text",
        tx,
        ty,
        hold: holdSec,
      });
    }
    this.run();
  }

  private run() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.step(dt);
      this.raf = this.ps.length ? requestAnimationFrame(tick) : 0;
      if (!this.raf) this.ctx.clearRect(0, 0, this.w, this.h);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private step(dt: number) {
    const c = this.ctx;
    // fade previous frame for trails (keeps canvas transparent)
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "rgba(0,0,0,0.28)";
    c.fillRect(0, 0, this.w, this.h);
    c.globalCompositeOperation = "lighter";

    for (let i = this.ps.length - 1; i >= 0; i--) {
      const p = this.ps[i];
      p.life += dt;
      if (p.mode === "rocket") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life >= p.max) {
          this.ps.splice(i, 1);
          this.burst(p.x, p.y, p.burstColors);
          continue;
        }
      } else if (p.mode === "spark") {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 160 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else {
        // text: fly to target, hold & twinkle, then drift down
        if (p.life < p.hold!) {
          const k = Math.min(1, dt * (2.2 + Math.random() * 2));
          p.x += (p.tx! - p.x) * k;
          p.y += (p.ty! - p.y) * k;
        } else {
          p.vy += 120 * dt;
          p.y += p.vy * dt;
          p.x += (Math.random() - 0.5) * 30 * dt;
        }
      }
      const fade = p.mode === "text" ? (p.life < p.hold! ? 1 : 1 - (p.life - p.hold!) / (p.max - p.hold!)) : 1 - p.life / p.max;
      if (fade <= 0 || p.life > p.max) {
        this.ps.splice(i, 1);
        continue;
      }
      const tw = p.mode === "text" ? 0.6 + Math.random() * 0.4 : 1;
      c.globalAlpha = Math.max(0, fade) * tw;
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.ps = [];
  }
}
