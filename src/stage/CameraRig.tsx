"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getStageState } from "@/stage/store";
import { lerpStation } from "@/stage/useStationScroll";

export function CameraRig() {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const state = getStageState();
      if (state.reducedMotion) {
        pointer.current.x = 0;
        pointer.current.y = 0;
        return;
      }
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    const state = getStageState();
    if (state.paused) return;

    const blend =
      state.station.startsWith("work.") && state.nextStation?.startsWith("work.")
        ? state.stationProgress
        : 0;
    const shot = lerpStation(state.station, state.nextStation, blend);

    const narrow = typeof window !== "undefined" && window.innerWidth < 768;
    const compact = typeof window !== "undefined" && window.innerWidth < 480;
    const pull = compact ? 0.45 : narrow ? 0.28 : 0;

    targetPos.current.set(
      shot.position[0],
      shot.position[1] + (narrow ? 0.04 : 0),
      shot.position[2] + pull,
    );
    // Look lower on small screens so the figure sits higher above the assistant panel.
    look.current.set(shot.lookAt[0], shot.lookAt[1] - (narrow ? 0.1 : 0), shot.lookAt[2]);

    if (!state.reducedMotion) {
      targetPos.current.x += pointer.current.x * 0.08;
      targetPos.current.y += pointer.current.y * 0.04;
    }

    const ease = state.reducedMotion ? 1 : 1 - Math.exp(-4 * delta);
    camera.position.lerp(targetPos.current, ease);
    const desired = look.current.clone();
    if (!state.reducedMotion) desired.x += pointer.current.x * 0.05;
    camera.lookAt(desired);
  });

  return null;
}
