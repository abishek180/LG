/**
 * Page transitions: links ask the (always-mounted) overlay in the root layout
 * to cover the screen, the overlay navigates, then reveals the new page once
 * that page's preloader says it's ready.
 */
type Navigator = (href: string, label: string) => void;

let navigator_: Navigator | null = null;

export function registerNavigator(fn: Navigator) {
  navigator_ = fn;
  return () => {
    if (navigator_ === fn) navigator_ = null;
  };
}

export function navigateWithTransition(href: string, label: string) {
  if (navigator_) navigator_(href, label);
  else window.location.assign(href);
}

/** Menu open/close store (so other fixed UI can hide while it's open) */
let menuOpen = false;
const menuSubs = new Set<() => void>();
export const menuStore = {
  get: () => menuOpen,
  set(v: boolean) {
    menuOpen = v;
    menuSubs.forEach((s) => s());
  },
  subscribe(fn: () => void) {
    menuSubs.add(fn);
    return () => {
      menuSubs.delete(fn);
    };
  },
};

/** True while the overlay covers the screen between two pages */
export const navState = { busy: false };

/** The home "Is this Anusree?" gate owns the scroll lock while it's up */
export const isGateUp = () => typeof document !== "undefined" && document.documentElement.dataset.gate === "on";
