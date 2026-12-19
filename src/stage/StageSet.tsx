"use client";

import { ContactShadows, Lightformer, Environment } from "@react-three/drei";

const VOID = "#070b12";

export function StageSet({ dim = false }: { dim?: boolean }) {
  const intensity = dim ? 0.45 : 1;

  return (
    <>
      <color attach="background" args={[VOID]} />
      <fog attach="fog" args={[VOID, 7, 16]} />

      <mesh position={[0, 1.4, -2.6]}>
        <planeGeometry args={[14, 9]} />
        <meshBasicMaterial color={VOID} toneMapped={false} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[2.6, 64]} />
        <meshStandardMaterial color="#101820" roughness={0.85} metalness={0.35} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[1.5, 1.58, 64]} />
        <meshBasicMaterial color="#3ee0c4" transparent opacity={0.55 * intensity} toneMapped={false} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <ringGeometry args={[1.72, 1.74, 64]} />
        <meshBasicMaterial color="#3ee0c4" transparent opacity={0.18 * intensity} toneMapped={false} />
      </mesh>

      <ambientLight intensity={0.25 * intensity} />
      <directionalLight
        castShadow
        position={[2.8, 4.8, 2.2]}
        intensity={1.5 * intensity}
        color="#d9f8ff"
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-2.4, 2.2, 1.4]} intensity={0.55 * intensity} color="#3ee0c4" />
      <directionalLight position={[0.2, 2.4, -2.8]} intensity={0.4 * intensity} color="#6ea8ff" />
      <pointLight position={[0, 2.4, 1.2]} intensity={0.35 * intensity} distance={5} color="#7ef0d8" />

      <Environment resolution={256}>
        <Lightformer intensity={0.9} position={[0, 4, 1]} scale={[8, 2, 1]} form="rect" color="#9fdfff" />
        <Lightformer intensity={0.55} position={[-3, 2, 2]} scale={[3, 4, 1]} form="rect" color="#3ee0c4" />
        <Lightformer intensity={0.35} position={[3, 1.5, -1]} scale={[2, 3, 1]} form="rect" color="#6ea8ff" />
      </Environment>

      <ContactShadows position={[0, 0.001, 0]} opacity={0.55 * intensity} scale={6} blur={2.6} far={3} />
    </>
  );
}

export function PlaceholderCharacter() {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.28, 1.05, 8, 16]} />
        <meshStandardMaterial color="#1c2a3d" roughness={0.35} metalness={0.55} />
      </mesh>
      <mesh position={[0, 1.72, 0]} castShadow>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#243448" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.72, 0.2]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color="#3ee0c4" toneMapped={false} />
      </mesh>
    </group>
  );
}
