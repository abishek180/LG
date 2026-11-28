/** Shown only on phones held sideways: the pinned scenes need portrait height. */
export default function RotateHint() {
  return (
    <div className="pointer-events-auto fixed inset-0 z-[90] hidden flex-col items-center justify-center gap-4 bg-ink px-8 text-center [@media(orientation:landscape)_and_(max-height:500px)_and_(pointer:coarse)]:flex">
      <div className="animate-bounce text-6xl">📱</div>
      <p className="font-funky text-3xl text-powder">Turn your phone upright, Chellakutty 💙</p>
      <p className="text-sm text-ice/70">This love letter was made to be read standing tall.</p>
    </div>
  );
}
