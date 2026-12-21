/**
 * Tiny loading registry. Every heavy thing a page needs before it can
 * scroll smoothly is a "task"; that page's preloader waits until all of its
 * tasks are done.
 *
 * Tasks are declared up-front (per page) so progress can't hit 100% before a
 * lazily loaded 3D scene has even had the chance to register itself.
 */
export const ALL_TASKS = ["fonts", "page", "cake3d", "heart3d", "console3d", "meet3d", "globe3d", "tree3d"] as const;
export type LoadTask = (typeof ALL_TASKS)[number];

const done = new Set<LoadTask>();
const listeners = new Set<() => void>();
const SHARED: LoadTask[] = ["fonts", "page"];

export function markLoaded(task: LoadTask) {
  if (done.has(task)) return;
  done.add(task);
  listeners.forEach((l) => l());
}

/** A page's 3D scenes re-mount on every visit, so their warm-up must be re-awaited. */
export function resetLoaded(tasks: readonly LoadTask[]) {
  tasks.forEach((t) => !SHARED.includes(t) && done.delete(t));
}

export function loadProgress(tasks: readonly LoadTask[]) {
  return tasks.filter((t) => done.has(t)).length / tasks.length;
}

export function onLoadProgress(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Set once the first (full) preloader has revealed the site in this tab. */
export const LOADED_EVENT = "love:loaded";
/** Fired by a page's quiet preloader once its tasks are done (after a page transition). */
export const PAGE_READY_EVENT = "love:page-ready";
/** Fired every time a page becomes visible (preloader exit or page-transition reveal). */
export const REVEAL_EVENT = "love:revealed";

declare global {
  interface Window {
    __loveLoaded?: boolean;
  }
}

/**
 * Every page after the first one in a visit: no loader UI, just wait for this
 * page's tasks (or a timeout) and tell the page-transition overlay to reveal.
 */
export function quietReady(tasks: readonly LoadTask[], maxWait = 4500) {
  let sent = false;
  const ready = () => {
    if (sent) return;
    sent = true;
    window.dispatchEvent(new Event(PAGE_READY_EVENT));
  };
  const check = () => loadProgress(tasks) >= 1 && ready();
  const off = onLoadProgress(check);
  const t = window.setTimeout(ready, maxWait);
  const raf = requestAnimationFrame(check);
  return () => {
    off();
    clearTimeout(t);
    cancelAnimationFrame(raf);
  };
}

/** Shared start for every loader: reset this page's 3D tasks, track fonts + window load. */
export function beginLoading(tasks: readonly LoadTask[]) {
  resetLoaded(tasks);
  document.fonts?.ready.then(() => markLoaded("fonts"));
  if (document.readyState === "complete") markLoaded("page");
  else window.addEventListener("load", () => markLoaded("page"), { once: true });
}

let revealed = false;

export function setPageRevealed(v: boolean) {
  revealed = v;
  if (v) window.dispatchEvent(new Event(REVEAL_EVENT));
}

/** Run `fn` as soon as the current page is on screen. Returns an unsubscribe. */
export function whenRevealed(fn: () => void) {
  if (revealed) {
    fn();
    return () => {};
  }
  window.addEventListener(REVEAL_EVENT, fn, { once: true });
  return () => window.removeEventListener(REVEAL_EVENT, fn);
}
