import type { Metadata } from "next";
import CounterLoader from "@/components/mv/CounterLoader";
import CornerBlobs from "@/components/mv/CornerBlobs";
import DragWall from "@/components/sections/wall/DragWall";

export const metadata: Metadata = { title: "Our wall 📌" };

/** Our wall: matvoyce /personal-style endless drag wall (no scrolling page). */
export default function WallPage() {
  return (
    <main className="relative h-svh w-full overflow-hidden bg-powder">
      <CounterLoader tasks={[]} caption="Our wall" />
      <DragWall />
      <CornerBlobs from="/wall" />
    </main>
  );
}
