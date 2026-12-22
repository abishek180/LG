"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { POSTERS } from "@/components/ui/FunkyPosters";
import EchoText from "@/components/mv/EchoText";
import SliceText from "@/components/mv/SliceText";
import { whenRevealed } from "@/lib/loading";
import { wallNotes, wallPhotos, type Photo, type WallNote } from "@/content/us";

type Item = { note: WallNote } | { poster: number } | { photo: Photo };
// notes with a poster after every two
// each note, then (while there are some left) one of our real photos, plus a poster after every two notes
const ITEMS: Item[] = wallNotes.flatMap((note, i) => {
  const out: Item[] = [{ note }];
  if (i < wallPhotos.length) out.push({ photo: wallPhotos[i] });
  if (i % 2) out.push({ poster: Math.floor(i / 2) % POSTERS.length });
  return out;
});
const TILT = [-3, 2, -1.5, 3, -2.5, 1];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const STEP = [7, 11, 13, 17, 19].find((s) => gcd(s, ITEMS.length) === 1) ?? 1;

function TileBody({ item, big = false }: { item: Item; big?: boolean }) {
  if ("photo" in item) {
    // polaroid: photo + handwritten caption
    return (
      <div className="flex h-full w-full flex-col bg-white p-[6%] pb-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" decoding="async" src={item.photo.src} alt={item.photo.caption} draggable={false} className="min-h-0 w-full flex-1 rounded-[0.4rem] object-cover" style={{ objectPosition: item.photo.pos }} />
        <span className="block py-[6%] text-center font-funky leading-tight text-ink" style={{ fontSize: big ? "1.9em" : "0.95em" }}>{item.photo.caption}</span>
      </div>
    );
  }
  if ("poster" in item) {
    const P = POSTERS[item.poster];
    return <P />;
  }
  const { note } = item;
  const s = big ? 2.6 : 1;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-[8%] text-center" style={{ background: note.bg, color: note.ink }}>
      {note.kind === "word" && <span className="font-judge" style={{ fontSize: `${(note.text.length > 5 ? 2.2 : 3.4) * s}em` }}>{note.text}</span>}
      {note.kind === "emoji" && (
        <>
          <span style={{ fontSize: `${4 * s}em` }}>{note.text}</span>
          <span className="mt-2 font-judge" style={{ fontSize: `${0.9 * s}em` }}>{note.sub}</span>
        </>
      )}
      {note.kind === "note" && (
        <>
          <span className="font-funky leading-tight" style={{ fontSize: `${1.25 * s}em` }}>{note.text}</span>
          <span className="mt-3 text-[0.8em] font-semibold opacity-70">— your baby</span>
        </>
      )}
    </div>
  );
}

/**
 * matvoyce /personal: an endless wall of posters and notes. Drag (or scroll)
 * to roam in any direction, tap a tile to look closer.
 */
export default function DragWall() {
  const root = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState({ cols: 0, rows: 0 });
  const [open, setOpen] = useState<number | null>(null);

  // size the tile pool to cover the screen (+ a ring for wrapping)
  useEffect(() => {
    const size = () => {
      const tile = window.innerWidth < 768 ? 0.44 : 0.17;
      const cw = window.innerWidth * tile;
      // enough tiles that every note, poster and photo is on the wall at least once
      const cols = Math.ceil(window.innerWidth / cw) + 2;
      const rows = Math.max(Math.ceil(window.innerHeight / (cw * 1.25)) + 3, Math.ceil(ITEMS.length / cols));
      setGrid({ cols, rows });
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  useEffect(() => {
    if (!grid.cols) return;
    const el = root.current!;
    const tiles = [...el.querySelectorAll<HTMLElement>(".dw-tile")];
    const cw = window.innerWidth * (window.innerWidth < 768 ? 0.44 : 0.17);
    const ch = cw * 1.25;
    const W = grid.cols * cw;
    const H = grid.rows * ch;
    const pos = { x: 0, y: 0, vx: -0.35, vy: -0.2 };
    let dragging = false;
    let lx = 0;
    let ly = 0;
    let moved = 0;
    const wrap = (v: number, m: number) => ((v % m) + m) % m;

    const layout = () => {
      tiles.forEach((t, i) => {
        const c = i % grid.cols;
        const r = Math.floor(i / grid.cols);
        const x = wrap(c * cw + pos.x, W) - cw;
        const y = wrap(r * ch + (c % 2 ? ch / 2 : 0) + pos.y, H) - ch;
        t.style.transform = `translate3d(${x}px,${y}px,0)`;
      });
    };
    const tick = (_t: number, dtMs: number) => {
      const k = dtMs / 16.7;
      if (!dragging) {
        pos.vx += (-0.35 - pos.vx) * 0.02 * k; // relax back to a slow idle drift
        pos.vy += (-0.2 - pos.vy) * 0.02 * k;
      }
      pos.x += pos.vx * k;
      pos.y += pos.vy * k;
      layout();
    };
    gsap.ticker.add(tick);

    const down = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lx = e.clientX;
      ly = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      pos.x += dx;
      pos.y += dy;
      pos.vx = dx;
      pos.vy = dy;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (moved < 6) {
        const t = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>(".dw-tile");
        if (t) setOpen(Number(t.dataset.item));
      }
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      pos.vx = -e.deltaX * 0.25;
      pos.vy = -e.deltaY * 0.25;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });

    // entrance after the loader / page transition
    gsap.set(tiles, { opacity: 0 });
    const off = whenRevealed(() => {
      gsap.fromTo(tiles, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(1.8)", stagger: { each: 0.02, from: "random" } });
      gsap.fromTo(".dw-title .slice-band", { xPercent: (i) => [-40, 34, -22][i % 3], skewX: (i) => [-14, 10, -8][i % 3], opacity: 0 }, { xPercent: 0, skewX: 0, opacity: 1, stagger: 0.07, duration: 1, ease: "expo.out", delay: 0.3 });
    });

    return () => {
      off();
      gsap.ticker.remove(tick);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [grid]);

  useEffect(() => {
    if (open === null) return;
    gsap.fromTo(".dw-big", { scale: 0.3, rotate: -20, opacity: 0 }, { scale: 1, rotate: -2, opacity: 1, duration: 0.6, ease: "back.out(1.8)" });
  }, [open]);

  const count = grid.cols * grid.rows;
  return (
    <>
      <div ref={root} data-cursor="DRAG" className="absolute inset-0 cursor-grab touch-none select-none overflow-hidden active:cursor-grabbing">
        {Array.from({ length: count }, (_, i) => {
          // a step coprime with the item count, so the first ITEMS.length tiles show every item once
          const idx = (i * STEP) % ITEMS.length;
          return (
            <div key={i} data-item={idx} className="dw-tile will-move absolute left-0 top-0 p-[0.6vw]" style={{ width: `${window.innerWidth < 768 ? 44 : 17}vw`, aspectRatio: "4 / 5" }}>
              <div
                className="h-full w-full overflow-hidden rounded-[1rem] border-[3px] border-ink text-[2.6vw] shadow-[6px_8px_0_rgba(4,10,44,0.2)] transition-transform duration-300 hover:scale-105 md:text-[1vw]"
                style={{ rotate: `${TILT[i % TILT.length]}deg` }}
              >
                <TileBody item={ITEMS[idx]} />
              </div>
            </div>
          );
        })}
      </div>

      <p className="pointer-events-none absolute inset-x-0 top-[14vh] z-20 mx-auto w-fit rounded-full border-2 border-ink bg-white px-4 py-1.5 text-center font-judge text-xs text-ink shadow-[0_3px_0_#040a2c] md:top-[12vh] md:text-sm">
        Drag around · tap anything 👆
      </p>
      <h1 className="dw-title pointer-events-none absolute inset-x-0 bottom-[3vh] z-20 text-center font-judge text-[21vw] leading-none text-ink md:text-[12vw]">
        <SliceText>
          <EchoText>Our wall</EchoText>
        </SliceText>
      </h1>

      {open !== null && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/70 p-[6vw] backdrop-blur-sm" onClick={() => setOpen(null)} data-cursor="CLOSE">
          <div className="dw-big aspect-[4/5] w-[80vw] max-w-[440px] overflow-hidden rounded-[1.6rem] border-[5px] border-ink text-[3.6vw] shadow-[14px_16px_0_#040a2c] md:text-[1.1vw]">
            <TileBody item={ITEMS[open]} big />
          </div>
        </div>
      )}
    </>
  );
}
