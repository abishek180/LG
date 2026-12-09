"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import WarmUp from "./WarmUp";
import { markLoaded } from "@/lib/loading";

/** Written by the section: which candles are lit, wind strength, when each went out. */
export const cakeState = {
  lit: [] as boolean[],
  outAt: [] as number[],
  wind: 0,
  pointerX: 0,
};

// deterministic pseudo-random so every render is identical
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Candle({ i, count, radius }: { i: number; count: number; radius: number }) {
  const flame = useRef<THREE.Group>(null);
  const smoke = useRef<THREE.Group>(null);
  const a = (i / count) * Math.PI * 2;
  const x = Math.cos(a) * radius;
  const z = Math.sin(a) * radius;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const lit = cakeState.lit[i] ?? true;
    const f = flame.current;
    if (f) {
      const target = lit ? 1 : 0;
      const s = THREE.MathUtils.lerp(f.scale.x, target, 0.25);
      const flicker = 1 + Math.sin(t * 18 + i * 3) * 0.08 + Math.sin(t * 31 + i) * 0.05;
      f.scale.set(s, s * flicker * (1 - cakeState.wind * 0.35), s);
      f.rotation.z = -cakeState.wind * 0.9 + Math.sin(t * 9 + i) * 0.05;
      f.visible = s > 0.02;
    }
    // smoke puff for ~1.6s after going out
    const sm = smoke.current;
    if (sm) {
      const since = cakeState.outAt[i] ? (performance.now() - cakeState.outAt[i]) / 1000 : 99;
      const on = !lit && since < 1.6;
      sm.visible = on;
      if (on) {
        sm.children.forEach((c, k) => {
          const life = Math.min(1, since / 1.6 + k * 0.12);
          c.position.set(Math.sin(t * 2 + k) * 0.05, 0.1 + life * 0.7, 0);
          c.scale.setScalar(0.04 + life * 0.09);
          ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - life);
        });
      }
    }
  });

  const stripe = i % 2 ? "#ffffff" : "#7cc4ff";
  return (
    <group position={[x, 1.8, z]}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.5, 12]} />
        <meshStandardMaterial color={stripe} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.06, 4]} />
        <meshBasicMaterial color="#222" />
      </mesh>
      <group ref={flame} position={[0, 0.6, 0]}>
        <mesh scale={[0.055, 0.12, 0.055]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshBasicMaterial color="#ffb347" toneMapped={false} transparent opacity={0.95} />
        </mesh>
        <mesh scale={[0.028, 0.07, 0.028]} position={[0, -0.02, 0]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#fff6dc" toneMapped={false} />
        </mesh>
        <mesh scale={0.16}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#ffb347" transparent opacity={0.12} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <group ref={smoke} position={[0, 0.55, 0]} visible={false}>
        {[0, 1, 2].map((k) => (
          <mesh key={k}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color="#c9d6ff" transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Cake({ candles }: { candles: number }) {
  const group = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.6, -0.05, -0.55, 0.45, -0.25, 0.45);
    s.bezierCurveTo(-0.08, 0.45, 0, 0.3, 0, 0.22);
    s.bezierCurveTo(0, 0.3, 0.08, 0.45, 0.25, 0.45);
    s.bezierCurveTo(0.55, 0.45, 0.6, -0.05, 0, -0.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 16 });
    g.center();
    return g;
  }, []);
  useEffect(() => () => heartGeo.dispose(), [heartGeo]);

  const drips = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        a: (i / 22) * Math.PI * 2,
        len: 0.12 + rand(i) * 0.28,
      })),
    [],
  );
  const sprinkles = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => {
        const r = 0.25 + rand(i + 50) * 0.7;
        const a = rand(i + 99) * Math.PI * 2;
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, rot: rand(i + 7) * Math.PI, c: ["#ffd36b", "#ffffff", "#ff8fa8", "#1f3cff"][i % 4] };
      }),
    [],
  );

  useFrame((state, dt) => {
    const g = group.current;
    if (g) {
      const target = state.clock.elapsedTime * 0.18 + cakeState.pointerX * 0.4;
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, target, 3, dt);
      // fit narrow (portrait phone) screens
      g.scale.setScalar(Math.min(1, state.viewport.width / 5.4));
    }
    if (light.current) {
      const litCount = cakeState.lit.filter(Boolean).length;
      const t = state.clock.elapsedTime;
      light.current.intensity = (litCount / Math.max(1, candles)) * (5 + Math.sin(t * 20) * 0.6);
    }
  });

  return (
    <group ref={group} position={[0, -0.95, 0]}>
      {/* plate */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[2.05, 2.1, 0.07, 64]} />
        <meshPhysicalMaterial color="#eef4ff" roughness={0.15} metalness={0.2} clearcoat={1} />
      </mesh>
      {/* bottom tier */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 1.0, 64]} />
        <meshStandardMaterial color="#4f8dff" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.5, 0.08, 12, 64]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      {/* cream drips over the bottom tier */}
      {drips.map((d, i) => (
        <mesh key={i} position={[Math.cos(d.a) * 1.5, 1.04 - d.len / 2, Math.sin(d.a) * 1.5]}>
          <capsuleGeometry args={[0.06, d.len, 4, 8]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 1.06, 0]}>
        <cylinderGeometry args={[1.52, 1.52, 0.06, 64]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>
      {/* top tier */}
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.75, 64]} />
        <meshStandardMaterial color="#dbeaff" roughness={0.5} />
      </mesh>
      {/* gold band */}
      <mesh position={[0, 1.18, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.06, 0.045, 12, 64]} />
        <meshPhysicalMaterial color="#ffcf66" metalness={0.5} roughness={0.25} emissive="#6b450c" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 1.8, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.05, 0.05, 12, 64]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>
      {/* sprinkles */}
      {sprinkles.map((s, i) => (
        <mesh key={`s${i}`} position={[s.x, 1.83, s.z]} rotation={[Math.PI / 2, 0, s.rot]}>
          <capsuleGeometry args={[0.012, 0.05, 2, 4]} />
          <meshStandardMaterial color={s.c} roughness={0.5} />
        </mesh>
      ))}
      {/* gold heart topper */}
      <mesh geometry={heartGeo} position={[0, 2.15, 0]} scale={0.42}>
        <meshPhysicalMaterial color="#ffcf66" metalness={0.45} roughness={0.22} clearcoat={1} emissive="#8a5a10" emissiveIntensity={0.45} />
      </mesh>
      {/* candles */}
      {Array.from({ length: candles }).map((_, i) => (
        <Candle key={i} i={i} count={candles} radius={0.72} />
      ))}
      <pointLight ref={light} position={[0, 2.6, 0]} color="#ffb347" distance={6} />
    </group>
  );
}

export default function CakeScene({ candles }: { candles: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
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
        camera={{ position: [0, 2.4, 7.6], fov: 38 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.15, 0)}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <WarmUp onReady={() => { markLoaded("cake3d"); setWarm(false); }} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <directionalLight position={[-4, 2, -2]} intensity={0.6} color="#7cc4ff" />
        <Cake candles={candles} />
        <Environment resolution={lite ? 64 : 128} frames={1}>
          <Lightformer intensity={2.5} position={[0, 4, -4]} scale={[8, 2, 1]} color="#ffffff" />
          <Lightformer intensity={2} position={[-4, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} color="#ffe6ad" />
          <Lightformer intensity={1.5} position={[4, 1, 2]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} color="#9fd2ff" />
        </Environment>
      </Canvas>
    </div>
  );
}
