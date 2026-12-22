"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Character } from "@/stage/character/Character";
import type { VisemeTrack } from "@/voice/types";

function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        castShadow
        position={[1.8, 3.6, 2.2]}
        intensity={1.45}
        color="#fff4e8"
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[-2, 2.2, -1.2]} intensity={0.65} color="#d8cfff" />
      <directionalLight position={[0, 2.4, 3]} intensity={0.4} color="#9fdfff" />
      <Environment resolution={128}>
        <Lightformer intensity={1} position={[0, 4, 1]} scale={[8, 2, 1]} form="rect" color="#ffffff" />
      </Environment>
      <ContactShadows position={[0, 0.001, 0]} opacity={0.4} scale={6} blur={2.4} far={3.5} />
    </>
  );
}

/** Compact GLB humanoid for the project presentation column (black-blazer model). */
export function PresenterCanvas({
  track,
  getTime,
  speaking,
}: {
  track: VisemeTrack | null;
  getTime: () => number;
  speaking: boolean;
}) {
  return (
    <Canvas
      className="h-full w-full"
      dpr={[1, 1.5]}
      frameloop="always"
      shadows
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      // Framed for the presenter column; character turns toward the projection.
      camera={{ fov: 30, near: 0.05, far: 40, position: [0.12, 1.36, 2.75] }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor("#000000", 0);
        camera.lookAt(0.12, 1.18, 0);
      }}
    >
      <StudioLights />
      <Character track={track} getTime={getTime} speaking={speaking} cloneScene />
    </Canvas>
  );
}
