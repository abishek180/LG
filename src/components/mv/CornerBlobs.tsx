import TransitionLink from "@/components/nav/TransitionLink";
import { pages } from "@/content/occasions";

/** Gold half-moons peeking from the bottom corners; they swell on hover. (matvoyce work pages) */
export default function CornerBlobs({ from }: { from: string }) {
  const i = pages.findIndex((p) => p.href === from);
  const prev = pages[(i - 1 + pages.length) % pages.length];
  const next = pages[(i + 1) % pages.length];
  const blob = "group fixed bottom-0 z-[60] grid h-[30vw] w-[30vw] place-items-start rounded-full border-[3px] border-ink bg-gold transition-transform duration-500 ease-[cubic-bezier(.3,1.6,.5,1)] hover:scale-[1.35] md:h-[13vw] md:w-[13vw]";
  return (
    <>
      <TransitionLink href={prev.href} data-cursor={`← ${prev.label}`} className={`${blob} left-0 origin-bottom-left -translate-x-1/3 translate-y-1/2`}>
        <span className="ml-[38%] mt-[16%] max-w-[58%] font-judge text-[2.8vw] leading-tight text-ink md:text-[0.85vw]">← {prev.label}</span>
      </TransitionLink>
      <TransitionLink href={next.href} data-cursor={`${next.label} →`} className={`${blob} right-0 origin-bottom-right translate-x-1/3 translate-y-1/2`}>
        <span className="ml-[7%] mt-[16%] max-w-[58%] font-judge text-[2.8vw] leading-tight text-ink md:text-[0.85vw]">{next.label} →</span>
      </TransitionLink>
    </>
  );
}
