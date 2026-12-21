import type { ReactNode } from "react";

/**
 * Puts a full-bleed (often dark, often pinned) section on the cream matvoyce
 * page as a thick-bordered "screen". No transforms here on purpose: pinned
 * sections inside must keep position: fixed working.
 */
export default function HomeFrame({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div id={id} className="bg-powder px-[2.5vw] py-[2vh]">
      <div className="overflow-hidden rounded-[1.4rem] border-[5px] border-ink shadow-[10px_12px_0_rgba(4,10,44,0.18)] md:rounded-[2.2rem]">{children}</div>
    </div>
  );
}
