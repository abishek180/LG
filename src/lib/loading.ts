/**
 * Tiny loading registry. Every heavy thing the site needs before it can
 * scroll smoothly is a "task"; the preloader waits until all are done.
 *
 * Tasks are declared up-front so progress can't hit 100% before a lazily
 * loaded 3D scene has even had the chance to register itself.
 */
export const LOAD_TASKS = ["fonts", "page", "cake3d", "heart3d", "console3d", "meet3d"] as const;
export type LoadTask = (typeof LOAD_TASKS)[number];

const done = new Set<LoadTask>();
const listeners = new Set<() => void>();

export function markLoaded(task: LoadTask) {
  if (done.has(task)) return;
  done.add(task);
  listeners.forEach((l) => l());
}

export function loadProgress() {
  return done.size / LOAD_TASKS.length;
}

export function onLoadProgress(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Set once the preloader has revealed the site. */
export const LOADED_EVENT = "love:loaded";

declare global {
  interface Window {
    __loveLoaded?: boolean;
  }
}
