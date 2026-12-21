"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import WarmUp from "./WarmUp";
import { markLoaded } from "@/lib/loading";

/** Written by the section: gravity from phone tilt, shake impulses, drag tilt. */
export const globeState = { gx: 0, gy: -1, shake: 0, tiltX: 0, tiltY: 0 };

const R = 1.38; // inner radius of the glass
const N_LITE = 160;
const N_FULL = 260;

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.6, -0.05, -0.55, 0.45, -0.25, 0.45);
  s.bezierCurveTo(-0.08, 0.45, 0, 0.3, 0, 0.22);
  s.bezierCurveTo(0, 0.3, 0.08, 0.45, 0.25, 0.45);
  s.bezierCurveTo(0.55, 0.45, 0.6, -0.05, 0, -0.5);
  return s;
}

type Sim = { n: number; pos: Float32Array; vel: Float32Array; spin: Float32Array };

/** particles start settled on the snow */
function makeSim(n: number): Sim {
  const pos = new Float32Array(n * 3);
  const vel = new Float32Array(n * 3);
  const spin = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 1.1;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = -0.55 + Math.random() * 0.08;
    pos[i * 3 + 2] = Math.sin(a) * r;
    spin[i] = Math.random() * Math.PI * 2;
  }
  return { n, pos, vel, spin };
}

function Glitter({ n }: { n: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.ShapeGeometry(heartShape(), 4);
    g.scale(0.055, 0.055, 0.055);
    return g;
  }, []);
  const simRef = useRef<Sim | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const m = mesh.current!;
    const palette = ["#ffffff", "#dbeaff", "#7cc4ff", "#f5c56b", "#ffe6ad", "#ff8fb8"].map((c) => new THREE.Color(c));
    for (let i = 0; i < n; i++) m.setColorAt(i, palette[i % palette.length]);
    m.instanceColor!.needsUpdate = true;
    return () => geo.dispose();
  }, [n, geo]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const d = Math.min(dt, 0.1); // real time (capped) so it behaves the same at any frame rate
    if (!simRef.current || simRef.current.n !== n) simRef.current = makeSim(n);
    const { pos, vel, spin } = simRef.current;
    const gs = globeState;
    // shake impulse: random swirl kick, then decay
    // shake impulse, applied & decayed in real time (not per frame)
    const kick = gs.shake * Math.min(1, d * 30);
    gs.shake *= Math.pow(0.9, d * 60);
    const t = state.clock.elapsedTime;
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      if (kick > 0.02) {
        vel[k] += (Math.random() - 0.5) * kick * 3.5;
        vel[k + 1] += (Math.random() * 0.9 + 0.1) * kick * 3.8;
        vel[k + 2] += (Math.random() - 0.5) * kick * 3.5;
        // swirl around the vertical axis
        vel[k] += -pos[k + 2] * kick * 1.2;
        vel[k + 2] += pos[k] * kick * 1.2;
      }
      // slow "water" gravity in the tilt direction + drag + a little drift
      vel[k] += gs.gx * 0.55 * d + Math.sin(t + i) * 0.01 * d;
      vel[k + 1] += gs.gy * 0.9 * d;
      // frame-rate independent drag (≈ 0.975 per 60fps frame)
      const drag = Math.pow(0.975, d * 60);
      vel[k] *= drag;
      vel[k + 1] *= drag;
      vel[k + 2] *= drag;
      pos[k] += vel[k] * d;
      pos[k + 1] += vel[k + 1] * d;
      pos[k + 2] += vel[k + 2] * d;
      // floor (snow) and glass wall
      if (pos[k + 1] < -0.6) {
        pos[k + 1] = -0.6;
        vel[k + 1] *= -0.2;
        vel[k] *= 0.8;
        vel[k + 2] *= 0.8;
      }
      const len = Math.hypot(pos[k], pos[k + 1], pos[k + 2]);
      if (len > R) {
        const s = R / len;
        pos[k] *= s;
        pos[k + 1] *= s;
        pos[k + 2] *= s;
        vel[k] *= -0.3;
        vel[k + 1] *= -0.3;
        vel[k + 2] *= -0.3;
      }
      spin[i] += (Math.abs(vel[k]) + Math.abs(vel[k + 1])) * d * 6;
      dummy.position.set(pos[k], pos[k + 1], pos[k + 2]);
      dummy.rotation.set(spin[i], spin[i] * 0.7, spin[i] * 0.3);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geo, undefined, n]}>
      <meshStandardMaterial side={THREE.DoubleSide} metalness={0.6} roughness={0.25} emissive="#223a8a" emissiveIntensity={0.25} />
    </instancedMesh>
  );
}

/** Tiny chibi couple standing together on the snow */
const toon = (c: string) => new THREE.MeshToonMaterial({ color: c });

function Couple() {
  const m = useMemo(
    () => ({ skin: toon("#c98c6b"), hair: toon("#1a0f0c"), her: toon("#5aa9ff"), me: toon("#24305e"), white: new THREE.MeshBasicMaterial({ color: "#fff" }), black: new THREE.MeshBasicMaterial({ color: "#120a08" }) }),
    [],
  );
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (g.current) g.current.position.y = -0.58 + Math.abs(Math.sin(s.clock.elapsedTime * 1.6)) * 0.02;
  });
  const person = (x: number, outfit: THREE.Material, her: boolean) => (
    <group position={[x, 0, 0]} rotation-y={x < 0 ? 0.35 : -0.35}>
      <mesh position={[0, 0.22, 0]} material={outfit}>
        <capsuleGeometry args={[0.1, 0.12, 4, 10]} />
      </mesh>
      {her && (
        <mesh position={[0, 0.14, 0]} material={outfit}>
          <coneGeometry args={[0.16, 0.2, 16, 1, true]} />
        </mesh>
      )}
      <mesh position={[0, 0.05, 0]} material={m.white}>
        <boxGeometry args={[0.16, 0.05, 0.1]} />
      </mesh>
      <group position={[0, 0.5, 0]}>
        <mesh material={m.skin}>
          <sphereGeometry args={[0.17, 20, 16]} />
        </mesh>
        <mesh position={[0, 0.03, -0.01]} rotation-x={-0.35} material={m.hair}>
          <sphereGeometry args={[0.185, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        </mesh>
        {her && (
          <>
            <mesh position={[0, -0.1, -0.07]} material={m.hair}>
              <capsuleGeometry args={[0.14, 0.14, 4, 10]} />
            </mesh>
            <mesh position={[0, 0.19, -0.06]} material={m.hair}>
              <sphereGeometry args={[0.07, 12, 8]} />
            </mesh>
          </>
        )}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.06, 0, 0.155]} material={m.black}>
            <sphereGeometry args={[0.022, 8, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
  return (
    <group ref={g} position={[0, -0.58, 0.1]}>
      {person(-0.17, m.her, true)}
      {person(0.17, m.me, false)}
      {/* held hands */}
      <mesh position={[0, 0.24, 0.08]} material={m.skin}>
        <sphereGeometry args={[0.045, 10, 8]} />
      </mesh>
    </group>
  );
}

function Globe({ lite }: { lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    const gs = globeState;
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -gs.tiltX * 0.35, 5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, gs.tiltY * 0.25, 5, dt);
    g.rotation.y += dt * 0.12;
    // wobble when shaken
    g.position.x = Math.sin(s.clock.elapsedTime * 40) * gs.shake * 0.05;
  });
  return (
    <group ref={group} position={[0, 0.15, 0]}>
      {/* snowy ground */}
      <mesh position={[0, -0.62, 0]}>
        <cylinderGeometry args={[1.12, 1.12, 0.06, 48]} />
        <meshStandardMaterial color="#eef4ff" roughness={0.9} />
      </mesh>
      <Couple />
      <Glitter n={lite ? N_LITE : N_FULL} />
      {/* glass dome */}
      <mesh>
        <sphereGeometry args={[1.45, 48, 32]} />
        <meshPhysicalMaterial color="#dbeaff" transparent opacity={0.16} roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={2.5} depthWrite={false} />
      </mesh>
      {/* base */}
      <mesh position={[0, -1.3, 0]}>
        <cylinderGeometry args={[1.25, 1.45, 0.7, 48]} />
        <meshPhysicalMaterial color="#0a1a5c" roughness={0.3} clearcoat={1} />
      </mesh>
      <mesh position={[0, -0.95, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.27, 0.05, 12, 64]} />
        <meshPhysicalMaterial color="#ffcf66" metalness={0.6} roughness={0.25} emissive="#6b450c" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, -1.66, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.46, 0.05, 12, 64]} />
        <meshPhysicalMaterial color="#ffcf66" metalness={0.6} roughness={0.25} emissive="#6b450c" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

export default function GlobeScene() {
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
        camera={{ position: [0, 0.2, 5.6], fov: 40 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <WarmUp onReady={() => { markLoaded("globe3d"); setWarm(false); }} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.8} />
        <pointLight position={[0, 0.4, 0]} intensity={4} color="#7cc4ff" distance={3} />
        <Globe lite={lite} />
        <Environment resolution={lite ? 64 : 128} frames={1}>
          <Lightformer intensity={3} position={[0, 4, -4]} scale={[8, 2, 1]} color="#ffffff" />
          <Lightformer intensity={2} position={[-4, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 3, 1]} color="#9fd2ff" />
          <Lightformer intensity={2} position={[4, 1, 2]} rotation-y={-Math.PI / 2} scale={[5, 3, 1]} color="#ffe6ad" />
          <Lightformer form="ring" intensity={4} position={[2, 2, 5]} scale={1.5} color="#ffffff" />
        </Environment>
      </Canvas>
    </div>
  );
}
