import { gsap } from "gsap";

/**
 * One shared ticker turns scroll speed into a smoothed velocity and writes it
 * to every visible echo element as `--v` (the echo layers' CSS reads it).
 */
const visible = new Set<HTMLElement>();
const io = typeof window !== "undefined" ? new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement)))) : null;

let v = 0;
let lastY = 0;
let users = 0;
let lastS = "0.00";

const tick = () => {
  const y = window.scrollY;
  const dy = Math.max(-45, Math.min(45, y - lastY));
  lastY = y;
  v += (dy - v) * 0.12;
  if (Math.abs(v) < 0.02) v = 0;
  const s = v.toFixed(2);
  if (s === lastS) return;
  lastS = s;
  visible.forEach((el) => el.style.setProperty("--v", s));
};

function start() {
  if (users++ === 0) {
    lastY = window.scrollY;
    gsap.ticker.add(tick);
  }
}
function stop() {
  if (--users === 0) gsap.ticker.remove(tick);
}

/** Smoothed scroll velocity in px/frame (+ = scrolling down) */
export const scrollVelocity = () => v;

export function trackEcho(el: HTMLElement) {
  start();
  io?.observe(el);
  el.style.setProperty("--v", lastS);
  return () => {
    io?.unobserve(el);
    visible.delete(el);
    stop();
  };
}

/** For components that only need the velocity (marquees) */
export function retainVelocity() {
  start();
  return stop;
}
