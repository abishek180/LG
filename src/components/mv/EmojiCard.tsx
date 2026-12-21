/** Simple poster card for the hero's flipping frame (no photos of her, by design). */
export default function EmojiCard({ e, bg, label, ink = "#040a2c" }: { e: string; bg: string; label: string; ink?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[0.6em] p-[8%] text-center" style={{ background: bg, color: ink }}>
      <span className="text-[16vw] leading-none md:text-[7vw]">{e}</span>
      <span className="font-judge text-[4.4vw] md:text-[1.7vw]">{label}</span>
    </div>
  );
}
