"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { globeState } from "@/components/three/GlobeScene";
import { madeForUs } from "@/content/love";

const GlobeScene = dynamic(() => import("@/components/three/GlobeScene"), { ssr: false });
const { globe } = madeForUs;
const SECRET_AT = 3.2; // accumulated shake energy needed for the secret

type PermEvent = { requestPermission?: () => Promise<"granted" | "denied"> };

/** ❄️ Tilt & shake the phone (or drag on desktop) to swirl our snow globe. */
export default function SnowGlobe() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [sensors, setSensors] = useState<"off" | "on" | "denied">("off");
  const [secret, setSecret] = useState(false);
  const energy = useRef(0);

  useGSAP(
    () => {
      gsap.from(".sg-in", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );

  const addShake = (amount: number) => {
    globeState.shake = Math.min(1.6, globeState.shake + amount);
    energy.current += amount;
    if (energy.current > SECRET_AT && !secret) {
      setSecret(true);
      gsap.fromTo(".sg-secret", { opacity: 0, y: 20, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(2)", delay: 0.6 });
    }
  };

  // Desktop / no-sensor: drag over the globe to tilt; fast drags shake it
  useEffect(() => {
    const el = stage.current!;
    let lx = 0;
    let ly = 0;
    let lt = 0;
    let down = false;
    const pd = (e: PointerEvent) => {
      down = true;
      lx = e.clientX;
      ly = e.clientY;
      lt = performance.now();
    };
    const pm = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (sensors !== "on") {
        globeState.tiltX = ((e.clientX - r.left) / r.width) * 2 - 1;
        globeState.tiltY = ((e.clientY - r.top) / r.height) * 2 - 1;
        globeState.gx = globeState.tiltX * 0.9;
      }
      if (!down) return;
      const now = performance.now();
      const speed = Math.hypot(e.clientX - lx, e.clientY - ly) / Math.max(1, now - lt);
      if (speed > 1.2) addShake(Math.min(0.5, speed * 0.12));
      lx = e.clientX;
      ly = e.clientY;
      lt = now;
    };
    const pu = () => (down = false);
    el.addEventListener("pointerdown", pd);
    el.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    return () => {
      el.removeEventListener("pointerdown", pd);
      el.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
    };
  });

  // Phone sensors: tilt = gravity direction, shake = impulses
  useEffect(() => {
    if (sensors !== "on") return;
    const D = Math.PI / 180;
    const onOrient = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma ?? 0; // left / right
      const beta = e.beta ?? 60; // front / back
      globeState.gx = Math.sin(Math.max(-80, Math.min(80, gamma)) * D);
      globeState.gy = -Math.max(0.3, Math.sin(Math.max(0, Math.min(180, beta)) * D));
      globeState.tiltX = gamma / 45;
      globeState.tiltY = (beta - 60) / 60;
    };
    let last = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.acceleration;
      if (!a) return;
      const mag = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      const now = performance.now();
      if (mag > 11 && now - last > 120) {
        last = now;
        addShake(Math.min(0.7, mag / 30));
      }
    };
    window.addEventListener("deviceorientation", onOrient);
    window.addEventListener("devicemotion", onMotion);
    return () => {
      window.removeEventListener("deviceorientation", onOrient);
      window.removeEventListener("devicemotion", onMotion);
    };
  });

  const enableSensors = async () => {
    try {
      const DM = DeviceMotionEvent as unknown as PermEvent;
      const DO = DeviceOrientationEvent as unknown as PermEvent;
      if (DM.requestPermission) {
        const [m, o] = await Promise.all([DM.requestPermission(), DO.requestPermission?.() ?? Promise.resolve("granted" as const)]);
        if (m !== "granted" || o !== "granted") {
          setSensors("denied");
          return;
        }
      }
      setSensors("on");
      addShake(0.6);
    } catch {
      setSensors("denied");
    }
  };

  const isTouch = useSyncExternalStore(
    () => () => {},
    () => window.matchMedia("(pointer: coarse)").matches,
    () => false,
  );

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-[radial-gradient(70%_60%_at_50%_55%,#14287a,#081443_55%,#040a2c)] px-[4vw] py-[12vh] text-center text-white">
      <p className="sg-in text-xs font-semibold uppercase tracking-[0.4em] text-gold md:text-sm">Made only for us</p>
      <h2 className="sg-in mt-2 font-funky text-[10vw] leading-none md:text-[4.8vw]">{globe.title}</h2>
      <p className="sg-in mx-auto mt-4 max-w-xl text-base text-ice/75 md:text-lg">{globe.intro}</p>

      <div ref={stage} className="sg-in relative mx-auto mt-[4vh] aspect-square w-[92vw] max-w-[560px] cursor-grab touch-pan-y">
        <GlobeScene />
      </div>

      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {isTouch && sensors !== "on" && (
          <button onClick={enableSensors} className="rounded-full bg-[linear-gradient(135deg,#ffe6ad,#f5c56b)] px-6 py-3.5 font-bold text-ink shadow-[0_12px_40px_-12px_#f5c56b]">
            📱 Enable tilt & shake
          </button>
        )}
        <button onClick={() => addShake(0.9)} className="glass rounded-full px-6 py-3.5 font-semibold text-white transition active:scale-95">
          ✨ Shake it!
        </button>
      </div>
      <p className="mt-3 text-xs text-ice/50">
        {sensors === "on" ? "Tilt to move the glitter · shake hard for a surprise" : sensors === "denied" ? "Motion not allowed. Drag or tap Shake instead" : isTouch ? "Tap “Enable tilt & shake”, then move your phone" : "Move your mouse to tilt · drag fast to shake"}
      </p>

      <p className="sg-secret mx-auto mt-6 max-w-xl font-funky text-[7vw] leading-tight text-white opacity-0 drop-shadow-[0_6px_30px_#1f3cff] md:text-[2.6vw]">
        {secret ? globe.secret : " "}
      </p>
    </section>
  );
}
