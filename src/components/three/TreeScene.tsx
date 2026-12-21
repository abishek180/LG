"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import WarmUp from "./WarmUp";
import { markLoaded } from "@/lib/loading";

export type OrnKind = "blue" | "gold" | "heart" | "candy";
export type Orn = { id: number; kind: OrnKind; pos: [number, number, number] };

/** Written by the section's drag handler */
export const treeState = { rot: 0, vel: 0.25 };

const TIERS = [
  { y: 0.6, r: 1.6, h: 1.6 },
  { y: 1.5, r: 1.25, h: 1.4 },
  { y: 2.3, r: 0.92, h: 1.2 },
  { y: 2.95, r: 0.56, h: 0.9 },
];

function heartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.6);
  s.bezierCurveTo(-1.2, 0.2, -0.6, 1.1, 0, 0.5);
  s.bezierCurveTo(0.6, 1.1, 1.2, 0.2, 0, -0.6);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
  g.center();
  return g;
}

function starGeometry() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.45 : 1;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
  g.center();
  return g;
}

function Ornament({ o, heart }: { o: Orn; heart: THREE.BufferGeometry }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current!;
    const s = THREE.MathUtils.lerp(g.scale.x, 1, Math.min(1, dt * 10));
    g.scale.setScalar(s);
  });
  return (
    <group ref={ref} position={o.pos} scale={0.001}>
      {o.kind === "heart" ? (
        <mesh geometry={heart} scale={0.14} rotation={[0, Math.atan2(o.pos[0], o.pos[2]), 0]}>
          <meshPhysicalMaterial color="#ff5c93" roughness={0.25} clearcoat={1} emissive="#7a1238" emissiveIntensity={0.3} />
        </mesh>
      ) : (
        <mesh>
          <sphereGeometry args={[0.13, 20, 16]} />
          {o.kind === "candy" ? (
            <meshPhysicalMaterial color="#ffc2d9" roughness={0.3} clearcoat={1} />
          ) : (
            <meshStandardMaterial color={o.kind === "blue" ? "#2f5bff" : "#ffcf66"} metalness={0.85} roughness={0.18} emissive={o.kind === "blue" ? "#0a1a5c" : "#6b4510"} emissiveIntensity={0.35} />
          )}
        </mesh>
      )}
    </group>
  );
}

function Tree({ orns, onAdd, done }: { orns: Orn[]; onAdd: (p: [number, number, number]) => void; done: boolean }) {
  const group = useRef<THREE.Group>(null);
  const star = useRef<THREE.Mesh>(null);
  const lightsA = useRef<THREE.InstancedMesh>(null);
  const lightsB = useRef<THREE.InstancedMesh>(null);
  const heart = useMemo(() => heartGeometry(), []);
  const starGeo = useMemo(() => starGeometry(), []);

  // fairy lights on a spiral hugging the cone surface
  const spots = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = 44;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const y = -0.1 + t * 3.3;
      const r = 1.62 * (1 - t) + 0.08;
      const a = t * Math.PI * 2 * 4.5;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return pts;
  }, []);

  useEffect(() => {
    const m = new THREE.Matrix4();
    spots.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      (i % 2 ? lightsB : lightsA).current!.setMatrixAt(Math.floor(i / 2), m);
    });
    lightsA.current!.instanceMatrix.needsUpdate = true;
    lightsB.current!.instanceMatrix.needsUpdate = true;
  }, [spots]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    treeState.vel = THREE.MathUtils.lerp(treeState.vel, 0.25, Math.min(1, dt * 1.5));
    treeState.rot += treeState.vel * dt;
    group.current!.rotation.y = treeState.rot;
    const a = 0.55 + 0.45 * Math.sin(t * 3);
    (lightsA.current!.material as THREE.MeshBasicMaterial).color.setRGB(1 * a + 0.2, 0.85 * a + 0.15, 0.45 * a + 0.1);
    (lightsB.current!.material as THREE.MeshBasicMaterial).color.setRGB(0.35 * (1.5 - a), 0.7 * (1.5 - a), 1 * (1.5 - a));
    const s = star.current!;
    const target = done ? 0.36 : 0.28;
    s.scale.setScalar(THREE.MathUtils.lerp(s.scale.x, target + (done ? Math.sin(t * 4) * 0.02 : 0), Math.min(1, dt * 4)));
    (s.material as THREE.MeshStandardMaterial).emissiveIntensity = THREE.MathUtils.lerp((s.material as THREE.MeshStandardMaterial).emissiveIntensity, done ? 2.4 : 0.25, Math.min(1, dt * 3));
  });

  const place = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 8 || !e.face) return; // it was a drag, not a tap
    e.stopPropagation();
    const local = group.current!.worldToLocal(e.point.clone());
    const n = e.face.normal.clone();
    local.addScaledVector(n, 0.07);
    onAdd([local.x, local.y, local.z]);
  };

  return (
    <group position={[0, -1.55, 0]}>
      {/* snowy ground */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.22, 0]}>
        <circleGeometry args={[2.05, 48]} />
        <meshStandardMaterial color="#eef4ff" roughness={0.9} />
      </mesh>
      <group ref={group}>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.2, 0.26, 0.5, 12]} />
          <meshStandardMaterial color="#6b4423" roughness={0.9} />
        </mesh>
        {TIERS.map((t, i) => (
          <mesh key={i} position={[0, t.y, 0]} onClick={place}>
            <coneGeometry args={[t.r, t.h, 9, 1]} />
            <meshStandardMaterial color={i % 2 ? "#127556" : "#0e6249"} roughness={0.7} flatShading />
          </mesh>
        ))}
        <instancedMesh ref={lightsA} args={[undefined, undefined, Math.ceil(spots.length / 2)]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <instancedMesh ref={lightsB} args={[undefined, undefined, Math.floor(spots.length / 2)]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        {orns.map((o) => (
          <Ornament key={o.id} o={o} heart={heart} />
        ))}
        <mesh ref={star} geometry={starGeo} position={[0, 3.55, 0]} scale={0.28}>
          <meshStandardMaterial color="#ffd36b" metalness={0.6} roughness={0.25} emissive="#ffb21a" emissiveIntensity={0.25} toneMapped={false} />
        </mesh>
      </group>
      {done && <pointLight position={[0, 3.8, 1]} color="#ffcf66" intensity={6} distance={6} />}
    </group>
  );
}

export default function TreeScene({ orns, onAdd, done }: { orns: Orn[]; onAdd: (p: [number, number, number]) => void; done: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [warm, setWarm] = useState(true);
  const [lite] = useState(() => typeof window !== "undefined" && (window.matchMedia("(max-width: 768px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4));
  const [dpr, setDpr] = useState(lite ? 1.25 : 1.75);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap.current!);
    return () => io.disconnect();
  }, []);

  // drag to spin (horizontal), vertical swipes still scroll the page
  useEffect(() => {
    const el = wrap.current!;
    let down = false;
    let lx = 0;
    const pd = (e: PointerEvent) => {
      down = true;
      lx = e.clientX;
    };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lx;
      lx = e.clientX;
      treeState.rot += dx * 0.01;
      treeState.vel = dx * 0.4;
    };
    const pu = () => (down = false);
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    return () => {
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
    };
  }, []);

  return (
    <div ref={wrap} className="h-full w-full cursor-pointer touch-pan-y">
      <Canvas
        dpr={dpr}
        frameloop={warm || visible ? "always" : "never"}
        camera={{ position: [0, 0.6, 7.2], fov: 40 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.25, 0)}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <WarmUp onReady={() => { markLoaded("tree3d"); setWarm(false); }} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 4]} intensity={1.5} />
        <directionalLight position={[-4, 2, -2]} intensity={0.7} color="#7cc4ff" />
        <Tree orns={orns} onAdd={onAdd} done={done} />
        <Environment resolution={lite ? 64 : 128} frames={1}>
          <Lightformer intensity={2.5} position={[0, 4, -4]} scale={[8, 2, 1]} color="#ffffff" />
          <Lightformer intensity={2} position={[-4, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} color="#ffe6ad" />
          <Lightformer intensity={1.5} position={[4, 1, 2]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} color="#9fd2ff" />
        </Environment>
      </Canvas>
    </div>
  );
}
