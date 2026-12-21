/** Global label for the matvoyce-style cursor pill ("LOADING…", "DRAG", …). */
let forced = "";
const subs = new Set<() => void>();
export const cursorLabel = {
  get: () => forced,
  /** force a label everywhere (e.g. during a page transition); "" to release */
  set(v: string) {
    forced = v;
    subs.forEach((s) => s());
  },
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  },
};
