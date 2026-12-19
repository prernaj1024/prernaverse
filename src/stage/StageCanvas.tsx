"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { CameraRig } from "@/stage/CameraRig";
import { Character } from "@/stage/character/Character";
import { useStageStore } from "@/stage/store";
import type { VisemeTrack } from "@/voice/types";

function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight
        castShadow
        position={[2.2, 4.2, 2.4]}
        intensity={1.55}
        color="#fff4e8"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[-2.2, 2.4, -1.6]} intensity={0.7} color="#c9b8ff" />
      <directionalLight position={[0.2, 2.8, 3.2]} intensity={0.35} color="#9fdfff" />
      <Environment resolution={256}>
        <Lightformer intensity={1} position={[0, 4, 1]} scale={[8, 2, 1]} form="rect" color="#ffffff" />
        <Lightformer intensity={0.45} position={[-3, 2, 2]} scale={[3, 4, 1]} form="rect" color="#c9b8ff" />
      </Environment>
      <ContactShadows position={[0, 0.001, 0]} opacity={0.45} scale={8} blur={2.8} far={4} />
    </>
  );
}

export function StageCanvas({
  track,
  getTime,
  speaking,
}: {
  track: VisemeTrack | null;
  getTime: () => number;
  speaking: boolean;
  /** @deprecated OrbitControls no longer bind to the document body (UI clicks flung the camera). */
  eventSource?: HTMLElement | null;
}) {
  // Do not auto-pause the whole stage on tab hide — that left the humanoid
  // frozen/blank after returning, and speech already stops via StageRoot.

  return (
    <Canvas
      aria-hidden
      dpr={[1, 1.75]}
      // Keep the loop alive while paused so the last frame stays visible;
      // Pause only freezes animation/audio, not the whole GL context.
      frameloop="always"
      shadows
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      camera={{ fov: 30, near: 0.05, far: 50, position: [0.08, 1.58, 4.15] }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor("#000000", 0);
        camera.lookAt(0, 1.08, 0);
        // Recover if a prior session left the stage paused.
        if (useStageStore.getState().paused) {
          useStageStore.getState().dispatch({ type: "pause", value: false });
        }
      }}
    >
      <StudioLights />
      {/* Station-framed camera — no OrbitControls on document.body (those ate UI clicks). */}
      <CameraRig />
      <group position={[0, 0.1, 0]} scale={0.9}>
        <Character track={track} getTime={getTime} speaking={speaking} />
      </group>
    </Canvas>
  );
}
