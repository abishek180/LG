import TransitionLink from "@/components/nav/TransitionLink";

/** Tilted sticker logo, top-left on every occasion page. Takes her home. */
export default function StickerLogo() {
  return (
    <TransitionLink
      href="/"
      aria-label="Home"
      className="fixed left-3 top-3 z-[88] block -rotate-6 rounded-xl border-[3px] border-white bg-royal px-2.5 py-1.5 text-white shadow-[0_5px_0_#040a2c] transition-transform hover:rotate-3 hover:scale-105 md:left-[2.5vw] md:top-5 md:px-3 md:py-2"
    >
      <span className="block font-judge text-[13px] leading-[0.9] md:text-lg">Chella</span>
      <span className="block font-judge text-[13px] leading-[0.9] text-gold md:text-lg">kutty 💙</span>
    </TransitionLink>
  );
}
