import { useEffect, useState, type RefObject } from "react";

/** true while the element is on (or near) the screen; used to pause timers off-screen */
export function useInView(ref: RefObject<Element | null>, margin = "150px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}
