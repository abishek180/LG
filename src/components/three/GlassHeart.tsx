"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import WarmUp from "./WarmUp";
import { markLoaded } from "@/lib/loading";
import { Environment, Float, Lightformer, PerformanceMonitor } from "@react-three/drei";

/** Shared, mutable values written by GSAP and read every frame. */
/** pop: 0 → 1 when the hero unicorn bursts the heart (swells while it fades out) */
export const heartState = { progress: 0, pointerX: 0, pointerY: 0, pop: 0 };

function useHeartGeometry(lite: boolean) {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(5, 5);
    s.bezierCurveTo(5, 5, 4, 0, 0, 0);
    s.bezierCurveTo(-6, 0, -6, 7, -6, 7);
    s.bezierCurveTo(-6, 11, -3, 15.4, 5, 19);
    s.bezierCurveTo(12, 15.4, 16, 11, 16, 7);
    s.bezierCurveTo(16, 7, 16, 0, 10, 0);
    s.bezierCurveTo(7, 0, 5, 5, 5, 5);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 3.6, // big bevel = puffy, pillowy heart
      bevelSize: 2.6,
      // Fewer segments on phones: ~4x fewer vertices, visually identical at that size
      bevelSegments: lite ? 8 : 14,
      curveSegments: lite ? 24 : 40,
    });
    geo.center();
    geo.rotateZ(Math.PI); // shape is authored upside-down
    geo.scale(0.11, 0.11, 0.11);
    geo.computeVertexNormals();
    return geo;
  }, [lite]);
}

function Heart({ lite }: { lite: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geo = useHeartGeometry(lite);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const { progress, pointerX, pointerY } = heartState;
    const t = state.clock.elapsedTime;

    // Scroll spins the heart; pointer tilts it; a heartbeat pulses it.
    const targetY = progress * Math.PI * 2.2 + pointerX * 0.5 + Math.sin(t * 0.6) * 0.15;
    const targetX = pointerY * 0.35 + progress * 0.6;
    m.rotation.y = THREE.MathUtils.damp(m.rotation.y, targetY, 4, dt);
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, targetX, 4, dt);

    const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 2.4)), 12) * 0.06;
    // Shrink on narrow (portrait) screens so the name stays readable
    const fit = Math.min(1, state.viewport.width / 6.5);
    m.scale.setScalar((1 + progress * 0.9) * beat * fit * (1 + heartState.pop * 0.7));
  });

  return (
    <mesh ref={mesh} geometry={geo}>
      <meshPhysicalMaterial
        color="#3d7bff"
        roughness={0.08}
        metalness={0.05}
        clearcoat={1}
        clearcoatRoughness={0.05}
        // iridescence is the priciest part of the shader: desktop only
        iridescence={lite ? 0 : 1}
        iridescenceIOR={1.6}
        iridescenceThicknessMinimum={200}
        iridescenceThicknessMaximum={900}
        transparent
        opacity={0.88}
        envMapIntensity={2.2}
      />
    </mesh>
  );
}

export default function GlassHeart() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // Render until warmed up (even off-screen) so the preloader can wait for it
  const [warm, setWarm] = useState(true);
  const [lite] = useState(
    () => typeof window !== "undefined" && (window.matchMedia("(max-width: 768px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4),
  );
  const [dpr, setDpr] = useState(lite ? 1.25 : 1.75);

  // Stop rendering entirely once the hero is off-screen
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
        camera={{ position: [0, 0, 7], fov: 35 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        {/* Drop resolution automatically if the device can't hold the frame rate */}
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(lite ? 1.25 : 1.75)} />
        <WarmUp onReady={() => { markLoaded("heart3d"); setWarm(false); }} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={2} color="#ffffff" />
        <pointLight position={[-4, -2, 3]} intensity={30} color="#7cc4ff" />
        <Float speed={1.6} rotationIntensity={0.3} floatIntensity={0.8}>
          <Heart lite={lite} />
        </Float>
        {/* Studio lights baked once into an env map: no network HDR, no per-frame cost */}
        <Environment resolution={lite ? 128 : 256} frames={1}>
          <Lightformer intensity={4} position={[0, 5, -6]} scale={[12, 2, 1]} color="#ffffff" />
          <Lightformer intensity={3} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#9fd2ff" />
          <Lightformer intensity={3} position={[6, 1, 1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#c9b8ff" />
          <Lightformer form="ring" intensity={5} position={[2, 2, 6]} scale={2} color="#ffffff" />
        </Environment>
      </Canvas>
    </div>
  );
}
