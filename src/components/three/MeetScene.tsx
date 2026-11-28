"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import WarmUp from "./WarmUp";
import { markLoaded } from "@/lib/loading";

/** Written by the section's ScrollTrigger. */
export const meetState = { progress: 0 };

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));
const lerp = THREE.MathUtils.lerp;

const SKIN = "#c98c6b";
const HAIR = "#1a0f0c";

type Kind = "her" | "me";

function useToon(color: string) {
  return useMemo(() => new THREE.MeshToonMaterial({ color }), [color]);
}

/** Cute chibi built from primitives: big head, dot eyes, rosy cheeks. */
function Chibi({ kind, side, cycle }: { kind: Kind; side: -1 | 1; cycle: React.RefObject<number> }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  const skin = useToon(SKIN);
  const hair = useToon(HAIR);
  const outfit = useToon(kind === "her" ? "#5aa9ff" : "#24305e");
  const pants = useToon(kind === "her" ? SKIN : "#2b2f45");
  const shoe = useToon(kind === "her" ? "#ffffff" : "#f2f4ff");
  const black = useMemo(() => new THREE.MeshBasicMaterial({ color: "#120a08" }), []);
  const white = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff" }), []);
  const blush = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ff8fa8", transparent: true, opacity: 0.55 }), []);

  useFrame((state) => {
    const p = meetState.progress;
    const t = state.clock.elapsedTime;
    const run = seg(p, 0.04, 0.8);
    const hug = seg(p, 0.8, 0.94);
    const narrow = viewport.width < 4.5;
    const startX = Math.max(0.9, viewport.width / 2 - (narrow ? 0.45 : 1.1));
    const x = side * lerp(startX, 0.56, run); // stop cheek-to-cheek, heads never intersect
    const c = cycle.current ?? 0;
    const amp = (1 - hug) * (run > 0 && run < 1 ? 1 : 0.15);
    const swing = Math.sin(c) * 0.9 * amp;

    if (root.current) {
      root.current.position.x = x;
      root.current.position.y = Math.abs(Math.sin(c)) * 0.09 * amp + (hug >= 1 ? Math.abs(Math.sin(t * 3)) * 0.04 : 0);
      // 3/4 view while running, turn to face each other for the hug
      root.current.rotation.y = -side * (Math.PI / 2) * lerp(0.5, 0.82, hug);
      root.current.rotation.z = side * 0.05 * hug;
    }
    if (head.current) {
      head.current.rotation.z = side * 0.12 * hug;
      head.current.rotation.x = Math.sin(t * 2) * 0.03;
    }
    // arms: swing while running → wrap forward for the hug
    if (armL.current && armR.current) {
      armL.current.rotation.x = lerp(swing, -1.35, hug);
      armR.current.rotation.x = lerp(-swing, -1.35, hug);
      armL.current.rotation.z = lerp(0.15, -0.55, hug);
      armR.current.rotation.z = lerp(-0.15, 0.55, hug);
    }
    if (legL.current && legR.current) {
      legL.current.rotation.x = -swing;
      legR.current.rotation.x = swing;
    }
    if (shadow.current) {
      shadow.current.position.x = x;
      const s = 1 - (root.current?.position.y ?? 0) * 2;
      shadow.current.scale.set(s, s, s);
    }
  });

  const her = kind === "her";

  return (
    <>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.22} />
      </mesh>
      <group ref={root}>
        {/* legs (pivot at hip) */}
        {[-1, 1].map((s) => (
          <group key={s} ref={s < 0 ? legL : legR} position={[s * 0.14, 0.5, 0]}>
            <mesh position={[0, -0.22, 0]} material={pants}>
              <capsuleGeometry args={[0.1, 0.26, 4, 12]} />
            </mesh>
            <mesh position={[0, -0.44, 0.06]} material={shoe}>
              <sphereGeometry args={[0.12, 16, 12]} />
            </mesh>
          </group>
        ))}

        {/* torso */}
        <mesh position={[0, 0.82, 0]} material={outfit}>
          <capsuleGeometry args={[0.3, 0.32, 6, 16]} />
        </mesh>
        {her && (
          <mesh position={[0, 0.62, 0]} material={outfit}>
            <coneGeometry args={[0.46, 0.55, 24, 1, true]} />
          </mesh>
        )}
        {!her && (
          <mesh position={[0, 1.02, -0.18]} material={outfit}>
            <sphereGeometry args={[0.2, 16, 12]} />
          </mesh>
        )}

        {/* arms (pivot at shoulder) */}
        {[-1, 1].map((s) => (
          <group key={s} ref={s < 0 ? armL : armR} position={[s * 0.36, 1.02, 0]}>
            <mesh position={[0, -0.2, 0]} material={outfit}>
              <capsuleGeometry args={[0.085, 0.26, 4, 12]} />
            </mesh>
            <mesh position={[0, -0.4, 0]} material={skin}>
              <sphereGeometry args={[0.085, 12, 10]} />
            </mesh>
          </group>
        ))}

        {/* head */}
        <group ref={head} position={[0, 1.58, 0]}>
          <mesh material={skin}>
            <sphereGeometry args={[0.52, 32, 24]} />
          </mesh>
          {/* hair cap */}
          <mesh position={[0, 0.06, -0.03]} rotation-x={-0.35} material={hair}>
            <sphereGeometry args={[0.56, 32, 16, 0, Math.PI * 2, 0, Math.PI * (her ? 0.52 : 0.47)]} />
          </mesh>
          {her ? (
            <>
              {/* long hair + bun */}
              <mesh position={[0, -0.32, -0.22]} material={hair}>
                <capsuleGeometry args={[0.42, 0.45, 6, 16]} />
              </mesh>
              <mesh position={[0, 0.55, -0.2]} material={hair}>
                <sphereGeometry args={[0.2, 16, 12]} />
              </mesh>
              <mesh position={[0.2, 0.4, 0.3]} rotation-z={-0.4} material={outfit}>
                <torusGeometry args={[0.07, 0.03, 8, 16]} />
              </mesh>
            </>
          ) : (
            <mesh position={[0.08, 0.55, 0.12]} rotation={[0.5, 0, -0.4]} material={hair}>
              <coneGeometry args={[0.1, 0.22, 8]} />
            </mesh>
          )}
          {/* face */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.17, -0.02, 0.47]}>
              <mesh material={black}>
                <sphereGeometry args={[0.065, 16, 12]} />
              </mesh>
              <mesh position={[0.02, 0.025, 0.05]} material={white}>
                <sphereGeometry args={[0.02, 8, 6]} />
              </mesh>
              {her && (
                // cute flicked lashes on the outer corner
                <mesh position={[s * 0.07, 0.055, 0]} rotation-z={s * -0.7} material={black}>
                  <boxGeometry args={[0.045, 0.014, 0.01]} />
                </mesh>
              )}
            </group>
          ))}
          {[-1, 1].map((s) => (
            <mesh key={`b${s}`} position={[s * 0.3, -0.14, 0.42]} rotation-y={s * 0.5} material={blush}>
              <circleGeometry args={[0.075, 16]} />
            </mesh>
          ))}
          <mesh position={[0, -0.17, 0.49]} rotation-z={Math.PI} material={black}>
            <torusGeometry args={[0.06, 0.014, 6, 16, Math.PI]} />
          </mesh>
        </group>
      </group>
    </>
  );
}

/** Little hearts that float up once they're hugging */
function Hearts() {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.6, -0.05, -0.55, 0.45, -0.25, 0.45);
    s.bezierCurveTo(-0.08, 0.45, 0, 0.3, 0, 0.22);
    s.bezierCurveTo(0, 0.3, 0.08, 0.45, 0.25, 0.45);
    s.bezierCurveTo(0.55, 0.45, 0.6, -0.05, 0, -0.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 12 });
    g.center();
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color: "#4da3ff" }), []);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const hug = seg(meetState.progress, 0.86, 0.96);
    const t = state.clock.elapsedTime;
    g.children.forEach((h, i) => {
      const life = (t * 0.45 + i / g.children.length) % 1;
      h.position.set(Math.sin(i * 2.1 + t) * 0.5, 2.3 + life * 1.6, 0.2);
      h.scale.setScalar(hug * 0.22 * Math.sin(life * Math.PI));
      h.rotation.y = t * 2 + i;
    });
  });

  return (
    <group ref={group}>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} geometry={geo} material={mat} />
      ))}
    </group>
  );
}

function Scene() {
  const cycle = useRef(0);
  const last = useRef(0);
  const group = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  useFrame(() => {
    // run cycle advances with scroll distance: scroll faster → run faster
    const p = meetState.progress;
    cycle.current += Math.min(0.5, Math.abs(p - last.current) * 90);
    last.current = p;
    if (group.current) {
      const fit = Math.min(1, viewport.width / 5.2);
      const narrow = viewport.width < 4.5;
      group.current.scale.setScalar(narrow ? Math.max(0.62, fit) * 0.95 : 0.74);
      group.current.position.y = narrow ? -1.15 : -1.35;
    }
  });

  return (
    <group ref={group} position={[0, -1.15, 0]}>
      <Chibi kind="her" side={-1} cycle={cycle} />
      <Chibi kind="me" side={1} cycle={cycle} />
      <Hearts />
    </group>
  );
}

export default function MeetScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [warm, setWarm] = useState(true);
  const [lite] = useState(
    () => typeof window !== "undefined" && (window.matchMedia("(max-width: 768px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4),
  );
  const [dpr, setDpr] = useState(lite ? 1.25 : 1.75);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        dpr={dpr}
        frameloop={warm || visible ? "always" : "never"}
        camera={{ position: [0, 0.4, 7], fov: 32 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <WarmUp onReady={() => { markLoaded("meet3d"); setWarm(false); }} />
        <hemisphereLight args={["#dbeaff", "#1f3cff", 1.1]} />
        <directionalLight position={[3, 5, 6]} intensity={2.4} />
        <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#7cc4ff" />
        <Scene />
      </Canvas>
    </div>
  );
}
