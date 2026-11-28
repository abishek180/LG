"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/**
 * Lives inside a <Canvas>. Once a few frames have actually been drawn
 * (shaders compiled, env map baked, textures uploaded) it calls onReady once.
 */
export default function WarmUp({ frames = 4, onReady }: { frames?: number; onReady: () => void }) {
  const count = useRef(0);
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    count.current += 1;
    if (count.current >= frames) {
      fired.current = true;
      onReady();
    }
  });
  return null;
}
