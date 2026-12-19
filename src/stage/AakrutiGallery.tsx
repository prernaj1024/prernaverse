"use client";

import { useEffect, useState } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useStageStore } from "@/stage/store";

const FRAMES = [
  { id: "home", file: "/projects/aakruti/home.png", x: 1.25 },
  { id: "browse", file: "/projects/aakruti/browse.jpg", x: 1.55 },
  { id: "product", file: "/projects/aakruti/product.png", x: 1.85 },
  { id: "cart", file: "/projects/aakruti/cart.png", x: 2.15 },
  { id: "assistant", file: "/projects/aakruti/assistant.png", x: 2.45 },
  { id: "orders", file: "/projects/aakruti/orders.png", x: 2.75 },
] as const;

function Frame({
  file,
  x,
  highlight,
}: {
  file: string;
  x: number;
  highlight: boolean;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(file, { method: "HEAD" })
      .then((response) => {
        if (!cancelled) setReady(response.ok);
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  return (
    <group position={[x, 1.25, -0.2]}>
      <mesh>
        <boxGeometry args={[0.34, 0.01, 0.22]} />
        <meshStandardMaterial color="#3c3154" />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <planeGeometry args={[0.32, 0.5]} />
        <meshStandardMaterial color="#efe7da" />
      </mesh>
      <mesh position={[0, 0.28, 0.01]}>
        <planeGeometry args={[0.28, 0.44]} />
        {ready ? <ScreenTexture url={file} /> : <meshBasicMaterial color="#d7cfc2" toneMapped={false} />}
      </mesh>
      {highlight ? (
        <pointLight position={[0, 0.3, 0.4]} intensity={0.4} distance={1.2} color="#ddd2f2" />
      ) : null}
    </group>
  );
}

function ScreenTexture({ url }: { url: string }) {
  const texture = useTexture(url);
  const map = texture.clone();
  map.colorSpace = THREE.SRGBColorSpace;
  return <meshBasicMaterial map={map} toneMapped={false} />;
}

export function AakrutiGallery() {
  const station = useStageStore((state) => state.station);
  const show = station.startsWith("work");

  return (
    <group visible={show}>
      {FRAMES.map((frame) => (
        <Frame
          key={frame.id}
          file={frame.file}
          x={frame.x}
          highlight={station === `work.${frame.id}` || (frame.id === "home" && station === "work.intro")}
        />
      ))}
    </group>
  );
}
