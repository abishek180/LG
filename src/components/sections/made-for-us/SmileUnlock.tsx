"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { madeForUs } from "@/content/love";

const { smile } = madeForUs;
type Phase = "idle" | "loading" | "watching" | "unlocked" | "error";
type Landmarker = { detectForVideo: (v: HTMLVideoElement, t: number) => { faceBlendshapes?: { categories: { categoryName: string; score: number }[] }[] }; close: () => void };

// heart in 0..1 box units so it scales with the frame
const HEART_BOX = "M0.5 0.93 C 0.17 0.71, 0.01 0.48, 0.07 0.27 C 0.12 0.09, 0.35 0.03, 0.5 0.21 C 0.65 0.03, 0.88 0.09, 0.93 0.27 C 0.99 0.48, 0.83 0.71, 0.5 0.93 Z";

/** 😊 On-device smile detection (MediaPipe). Nothing leaves her phone. */
export default function SmileUnlock() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const meter = useRef<SVGCircleElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [msg, setMsg] = useState("");
  const stop = useRef<() => void>(() => {});

  useGSAP(
    () => {
      gsap.from(".su-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );

  useEffect(() => () => stop.current(), []);

  const burst = () => {
    const r = root.current!.querySelector(".su-frame")!.getBoundingClientRect();
    for (let i = 0; i < 36; i++) {
      const h = document.createElement("span");
      h.textContent = ["💙", "💛", "🩵", "✨"][i % 4];
      Object.assign(h.style, { position: "fixed", left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, zIndex: "70", pointerEvents: "none", fontSize: `${16 + Math.random() * 18}px` });
      document.body.appendChild(h);
      const a = Math.random() * Math.PI * 2;
      const d = 120 + Math.random() * 220;
      gsap.to(h, { x: Math.cos(a) * d, y: Math.sin(a) * d - 60, rotation: gsap.utils.random(-120, 120), opacity: 0, duration: 1.6, ease: "power3.out", onComplete: () => h.remove() });
    }
  };

  const unlock = () => {
    stop.current();
    setPhase("unlocked");
    burst();
    gsap.fromTo(".su-msg", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1.8)", stagger: 0.12, delay: 0.1 });
  };

  const start = async () => {
    if (phase === "loading" || phase === "watching") return;
    setPhase("loading");
    setMsg("Waking up the camera…");
    let stream: MediaStream | null = null;
    let landmarker: Landmarker | null = null;
    let raf = 0;
    stop.current = () => {
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      landmarker?.close();
      stream = null;
      landmarker = null;
    };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      const v = video.current!;
      v.srcObject = stream;
      await v.play();
      setMsg("Loading the smile detector…");
      const vision = await import("@mediapipe/tasks-vision");
      const files = await vision.FilesetResolver.forVisionTasks("/mediapipe");
      const opts = {
        baseOptions: { modelAssetPath: "/mediapipe/face_landmarker.task", delegate: "GPU" as const },
        runningMode: "VIDEO" as const,
        numFaces: 1,
        outputFaceBlendshapes: true,
      };
      try {
        landmarker = (await vision.FaceLandmarker.createFromOptions(files, opts)) as unknown as Landmarker;
      } catch {
        landmarker = (await vision.FaceLandmarker.createFromOptions(files, { ...opts, baseOptions: { ...opts.baseOptions, delegate: "CPU" } })) as unknown as Landmarker;
      }
      setPhase("watching");
      setMsg("Now… smile for me 😊");

      let held = 0;
      let lastT = performance.now();
      let lastVideoTime = -1;
      const C = 2 * Math.PI * 46;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!landmarker || v.readyState < 2 || v.currentTime === lastVideoTime) return;
        lastVideoTime = v.currentTime;
        const now = performance.now();
        const dt = now - lastT;
        lastT = now;
        const res = landmarker.detectForVideo(v, now);
        const cats = res.faceBlendshapes?.[0]?.categories ?? [];
        const get = (n: string) => cats.find((c) => c.categoryName === n)?.score ?? 0;
        const smileScore = cats.length ? (get("mouthSmileLeft") + get("mouthSmileRight")) / 2 : 0;
        if (!cats.length) setMsg("I can't see you… come closer 🥺");
        else if (smileScore < 0.35) setMsg("Now… smile for me 😊");
        else setMsg("Yes!! Keep smiling…");
        held = smileScore > 0.45 ? held + dt : Math.max(0, held - dt * 2);
        const progress = Math.min(1, held / 900);
        if (meter.current) meter.current.style.strokeDashoffset = String(C * (1 - progress));
        if (progress >= 1) unlock();
      };
      loop();
    } catch {
      stop.current();
      setPhase("error");
      setMsg("Camera not available. That's okay. Tap below 💙");
    }
  };

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-[radial-gradient(70%_60%_at_50%_40%,#14287a,#081443_60%,#040a2c)] px-[4vw] py-[12vh] text-center text-white">
      <p className="su-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Made only for us</p>
      <h2 className="su-in mt-2 font-funky text-[11vw] leading-none md:text-[5vw]">{smile.title}</h2>
      <p className="su-in mx-auto mt-4 max-w-xl text-base text-ice/75 md:text-lg">{smile.intro}</p>

      <div className="su-in su-frame relative mx-auto mt-[6vh] aspect-square w-[72vw] max-w-[420px]">
        {/* smile progress ring */}
        <svg viewBox="0 0 100 100" className="absolute -inset-[6%] h-[112%] w-[112%] -rotate-90">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" />
          <circle ref={meter} cx="50" cy="50" r="46" fill="none" stroke="url(#suGrad)" strokeWidth="3" strokeLinecap="round" strokeDasharray={2 * Math.PI * 46} strokeDashoffset={2 * Math.PI * 46} />
          <defs>
            <linearGradient id="suGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7cc4ff" />
              <stop offset="1" stopColor="#f5c56b" />
            </linearGradient>
          </defs>
        </svg>
        {/* heart-shaped camera window */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <clipPath id="suHeart" clipPathUnits="objectBoundingBox">
            <path d={HEART_BOX} />
          </clipPath>
        </svg>
        <div className="absolute inset-[6%] overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#3d6bff,#0a1a5c)]" style={{ clipPath: "url(#suHeart)" }}>
          <video ref={video} playsInline muted className={`h-full w-full scale-x-[-1] object-cover transition-opacity duration-700 ${phase === "watching" ? "opacity-100" : "opacity-0"}`} />
        </div>
        {phase !== "watching" && (
          <div className="absolute inset-0 grid place-items-center text-[22vw] md:text-[120px]">{phase === "unlocked" ? "😍" : "🙂"}</div>
        )}
      </div>

      <p className="mt-5 min-h-[1.6em] text-lg font-semibold text-champagne">{msg}</p>

      {phase !== "unlocked" ? (
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            onClick={start}
            disabled={phase === "loading" || phase === "watching"}
            className="rounded-full bg-[linear-gradient(135deg,#ffe6ad,#f5c56b)] px-7 py-3.5 font-bold text-ink shadow-[0_12px_40px_-12px_#f5c56b] transition hover:scale-105 disabled:opacity-60"
          >
            {phase === "loading" ? "Loading…" : phase === "watching" ? "Watching for your smile…" : "📷 Turn on camera"}
          </button>
          <button onClick={unlock} className="glass rounded-full px-6 py-3.5 font-semibold text-white">
            🙈 Camera shy? Tap here
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-2">
          <p className="su-msg gold-shine font-funky text-[8vw] leading-tight opacity-0 md:text-[3.2vw]">{smile.unlocked}</p>
          <p className="su-msg text-lg text-ice/85 opacity-0">{smile.sub}</p>
        </div>
      )}
    </section>
  );
}
