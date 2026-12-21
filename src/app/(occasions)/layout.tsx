import StickerLogo from "@/components/mv/StickerLogo";
import ScrollPill from "@/components/mv/ScrollPill";
import CursorHearts from "@/components/ui/CursorHearts";
import RotateHint from "@/components/ui/RotateHint";

/** Shared chrome for every occasion page (matvoyce-style sticker logo + scroll pill). */
export default function OccasionLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <StickerLogo />
      <ScrollPill />
      <CursorHearts />
      <RotateHint />
    </>
  );
}
