"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import WarmUp from "./WarmUp";
import { markLoaded } from "@/lib/loading";
import { Environment, Float, Lightformer, PerformanceMonitor, RoundedBox, Sparkles } from "@react-three/drei";

/** Written by the section's ScrollTrigger, read every frame. */
export const consoleState = { progress: 0, pointerX: 0 };

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));

/** Side panel silhouette: narrow waist, flared crown (next-gen console look) */
function usePanelGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.05, -2);
    s.lineTo(1.05, -2);
    s.quadraticCurveTo(0.7, 0, 1.35, 2.05);
    s.quadraticCurveTo(0, 2.25, -1.35, 2.05);
    s.quadraticCurveTo(-0.7, 0, -1.05, -2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 24 });
    g.center();
    g.rotateY(Math.PI / 2); // extrude axis → X (panel thickness)
    return g;
  }, []);
}

/** Cover art drawn on a canvas: original neon-sunset design */
function useCoverTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const g = c.getContext("2d")!;
    // sunset sky
    const sky = g.createLinearGradient(0, 80, 0, 640);
    sky.addColorStop(0, "#2b0b5a");
    sky.addColorStop(0.45, "#ff3d9a");
    sky.addColorStop(0.75, "#ff9a3d");
    sky.addColorStop(1, "#1a0633");
    g.fillStyle = sky;
    g.fillRect(0, 0, 512, 640);
    // sun
    g.fillStyle = "#ffd36b";
    g.beginPath();
    g.arc(256, 430, 110, Math.PI, 0);
    g.fill();
    g.fillStyle = "#ff3d9a";
    for (let i = 0; i < 6; i++) g.fillRect(140, 360 + i * 14, 232, 4 + i);
    // palms
    g.fillStyle = "#12041f";
    const palm = (x: number, h: number, flip: number) => {
      g.fillRect(x, 640 - h, 9, h);
      for (let k = 0; k < 6; k++) {
        g.save();
        g.translate(x + 4, 640 - h);
        g.rotate(((k - 2.5) * 0.45 + flip * 0.1));
        g.beginPath();
        g.ellipse(0, -10, 8, 60, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    };
    palm(60, 300, -1);
    palm(430, 260, 1);
    palm(395, 200, 1);
    g.fillRect(0, 590, 512, 50);
    // title
    g.save();
    g.translate(256, 250);
    g.rotate(-0.06);
    g.textAlign = "center";
    g.font = "italic 900 112px Arial Black, Impact, sans-serif";
    g.lineWidth = 14;
    g.strokeStyle = "#12041f";
    g.strokeText("GTA VI", 0, 0);
    g.fillStyle = "#ffffff";
    g.fillText("GTA VI", 0, 0);
    g.restore();
    // blue top band (console case style)
    g.fillStyle = "#1f3cff";
    g.fillRect(0, 0, 512, 80);
    g.fillStyle = "#fff";
    g.font = "700 34px Arial, sans-serif";
    g.textAlign = "left";
    g.fillText("NEXT GEN", 24, 52);
    // gift sticker
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.roundRect(300, 520, 190, 60, 30);
    g.fill();
    g.fillStyle = "#1f3cff";
    g.font = "700 22px Arial, sans-serif";
    g.textAlign = "center";
    g.fillText("from Chellakutty", 395, 557);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
}

function Scene({ lite }: { lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const consoleRef = useRef<THREE.Group>(null);
  const caseRef = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial[]>([]);
  const panel = usePanelGeometry();
  const cover = useCoverTexture();

  useEffect(() => () => { panel.dispose(); cover.dispose(); }, [panel, cover]);

  useFrame((state, dt) => {
    const p = consoleState.progress;
    const t = state.clock.elapsedTime;
    const narrow = state.viewport.width < 5;

    // 1) console rises in & turns to a 3/4 view
    const rise = seg(p, 0.0, 0.25);
    if (consoleRef.current) {
      consoleRef.current.position.y = THREE.MathUtils.lerp(-6, narrow ? 0.2 : 0, rise);
      consoleRef.current.rotation.y = THREE.MathUtils.lerp(-Math.PI * 0.9, -0.5, rise) + Math.sin(t * 0.5) * 0.05;
      consoleRef.current.position.x = narrow ? 0 : THREE.MathUtils.lerp(0, 1.1, seg(p, 0.25, 0.45));
    }
    // light strip powers on
    const on = seg(p, 0.15, 0.3) * (0.85 + Math.sin(t * 3) * 0.15);
    glow.current.forEach((m) => m && (m.opacity = on));

    // 2) game case flies in, spins, then docks beside the console
    const fly = seg(p, 0.25, 0.5);
    if (caseRef.current) {
      const cx = narrow ? 0.9 : -1.4;
      caseRef.current.position.x = THREE.MathUtils.lerp(7, cx, fly);
      caseRef.current.position.y = THREE.MathUtils.lerp(3, narrow ? -1.2 : -0.2, fly) + Math.sin(t * 1.2) * 0.06;
      caseRef.current.position.z = narrow ? 1.2 : 0.6;
      caseRef.current.rotation.y = THREE.MathUtils.lerp(Math.PI * 3, 0.35, fly);
      caseRef.current.rotation.z = THREE.MathUtils.lerp(0.6, -0.05, fly);
      const sc = narrow ? 0.75 : 1;
      caseRef.current.scale.setScalar(sc);
    }

    // 3) whole scene drifts with scroll + pointer
    if (group.current) {
      const target = seg(p, 0.5, 1) * 0.6 + consoleState.pointerX * 0.15;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, target, 3, dt);
      const s = (narrow ? 0.62 : 0.72) * THREE.MathUtils.lerp(1, 0.9, seg(p, 0.55, 1));
      group.current.scale.setScalar(s);
      // lift the scene so the story text at the bottom stays clear
      group.current.position.y = narrow ? 0.15 : 0.35;
    }
  });

  return (
    <group ref={group}>
      {/* Console */}
      <group ref={consoleRef} position={[0, -6, 0]}>
        {/* black core */}
        <RoundedBox args={[0.8, 3.7, 1.9]} radius={0.08} smoothness={lite ? 2 : 4}>
          <meshPhysicalMaterial color="#0b0d14" roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.2} />
        </RoundedBox>
        {/* white wings */}
        {[-1, 1].map((side) => (
          <mesh key={side} geometry={panel} position={[side * 0.47, 0.05, 0]} rotation={[0, 0, side * -0.05]}>
            <meshPhysicalMaterial color="#f4f6fb" roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
        ))}
        {/* blue light strips */}
        {[-1, 1].map((side, i) => (
          <mesh key={`g${side}`} position={[side * 0.41, 0.05, 0.96]}>
            <boxGeometry args={[0.035, 3.7, 0.035]} />
            <meshBasicMaterial ref={(m) => { if (m) glow.current[i] = m; }} color="#4da3ff" transparent opacity={0} toneMapped={false} />
          </mesh>
        ))}
        {/* disc slot + buttons */}
        <mesh position={[0.48, -1.2, 0.97]}>
          <boxGeometry args={[0.06, 1.1, 0.02]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        {/* stand */}
        <mesh position={[0, -2.05, 0]}>
          <cylinderGeometry args={[0.55, 0.6, 0.12, 32]} />
          <meshStandardMaterial color="#0b0d14" roughness={0.5} />
        </mesh>
      </group>

      {/* Game case */}
      <Float speed={2} rotationIntensity={0.15} floatIntensity={0.3}>
        <group ref={caseRef} position={[7, 3, 0.6]}>
          <RoundedBox args={[1.36, 1.7, 0.1]} radius={0.03} smoothness={2}>
            <meshStandardMaterial color="#0f1a4a" roughness={0.4} />
          </RoundedBox>
          <mesh position={[0, 0, 0.052]}>
            <planeGeometry args={[1.3, 1.64]} />
            <meshPhysicalMaterial map={cover} roughness={0.25} clearcoat={1} clearcoatRoughness={0.05} />
          </mesh>
        </group>
      </Float>

      <Sparkles count={lite ? 30 : 70} scale={[8, 6, 4]} size={lite ? 3 : 4} speed={0.4} color="#7cc4ff" />
    </group>
  );
}

export default function ConsoleScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  // Render until warmed up (even off-screen) so the preloader can wait for it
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
        camera={{ position: [0, 0.3, 9], fov: 35 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <WarmUp onReady={() => { markLoaded("console3d"); setWarm(false); }} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 6]} intensity={2.2} />
        <pointLight position={[-3, 1, 3]} intensity={25} color="#3d8bff" />
        <pointLight position={[3, -2, 2]} intensity={15} color="#a9b4ff" />
        <Scene lite={lite} />
        <Environment resolution={lite ? 128 : 256} frames={1}>
          <Lightformer intensity={3} position={[0, 5, -5]} scale={[10, 2, 1]} color="#ffffff" />
          <Lightformer intensity={2.5} position={[-5, 0, 3]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#9fd2ff" />
          <Lightformer intensity={2} position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#c9b8ff" />
        </Environment>
      </Canvas>
    </div>
  );
}
