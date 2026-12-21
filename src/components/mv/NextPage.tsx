import TransitionLink from "@/components/nav/TransitionLink";
import RollText from "@/components/nav/RollText";
import EchoText from "./EchoText";
import ImageTrail from "./ImageTrail";
import { nextPage } from "@/content/occasions";

/** Giant "next occasion" link at the bottom of every occasion page. */
export default function NextPage({ from }: { from: string }) {
  const p = nextPage(from);
  return (
    <section className="relative w-full overflow-hidden bg-powder px-[4vw] pb-[8vh] pt-[14vh] text-ink">
      <TransitionLink href={p.href} className="roll-host group relative z-10 block">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] md:text-sm">(Next) · {p.caption}</p>
        <div className="mt-4 flex items-end gap-[3vw]">
          <EchoText className="font-judge text-[17vw] md:text-[12vw]">
            <RollText text={p.label.toUpperCase()} />
          </EchoText>
          <span className="sticker mb-[2vw] h-[16vw] w-[16vw] shrink-0 -rotate-12 bg-royal text-[8vw] transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110 md:h-[8vw] md:w-[8vw] md:text-[4vw]">
            {p.sticker}
          </span>
        </div>
        <p className="mt-6 inline-flex items-center gap-3 rounded-full border-2 border-ink px-5 py-2 font-judge text-sm transition-colors group-hover:bg-ink group-hover:text-powder md:text-base">
          Take me there <span className="transition-transform group-hover:translate-x-1">→</span>
        </p>
      </TransitionLink>
      <ImageTrail />
      <p className="relative z-10 mt-[10vh] flex justify-between text-[11px] uppercase tracking-[0.25em] text-ink/60 md:text-xs">
        <span>Made with 💙 for Chellakutty</span>
        <span>Since 9.12.2018</span>
      </p>
    </section>
  );
}
