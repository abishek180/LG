"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

type Ctx = {
  pieces: boolean[];
  win: (i: number) => void;
  allWon: boolean;
  reset: () => void;
};

const LoveProgress = createContext<Ctx | null>(null);
const KEY = "anusree-heart-pieces";
const EMPTY = "[false,false,false]";

// Tiny localStorage-backed store
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};
const getSnapshot = () => localStorage.getItem(KEY) ?? EMPTY;
const getServerSnapshot = () => EMPTY;
const write = (v: boolean[] | null) => {
  if (v) localStorage.setItem(KEY, JSON.stringify(v));
  else localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
};

const parse = (raw: string): boolean[] => {
  try {
    const v = JSON.parse(raw);
    if (Array.isArray(v) && v.length === 3) return v.map(Boolean);
  } catch {}
  return [false, false, false];
};

export function LoveProgressProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const pieces = useMemo(() => parse(raw), [raw]);

  const win = useCallback((i: number) => {
    const current = parse(getSnapshot());
    if (current[i]) return;
    current[i] = true;
    write(current);
  }, []);

  const reset = useCallback(() => write(null), []);

  const value = useMemo(() => ({ pieces, win, allWon: pieces.every(Boolean), reset }), [pieces, win, reset]);

  return <LoveProgress.Provider value={value}>{children}</LoveProgress.Provider>;
}

export function useLoveProgress() {
  const ctx = useContext(LoveProgress);
  if (!ctx) throw new Error("useLoveProgress must be used inside LoveProgressProvider");
  return ctx;
}
