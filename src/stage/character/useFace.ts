"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getStageState } from "@/stage/store";
import { STAGE_TIMING, activeBodyClip, activeExpression } from "@/stage/machine";
import {
  ARKIT_EXPRESSIONS,
  EYE_CONTACT_MOVES,
} from "@/stage/character/performance";
import { setMorph } from "@/stage/character/morph-targets";

type FaceMeshes = {
  morphMeshes: THREE.Mesh[];
  head?: THREE.Object3D;
  leftEye?: THREE.Object3D;
  rightEye?: THREE.Object3D;
};

export function useFace(_root: THREE.Object3D | null, face: FaceMeshes) {
  const pointer = useRef({ x: 0, y: 0 });
  const faceRef = useRef(face);
  const current = useRef<Record<string, number>>({});

  useEffect(() => {
    faceRef.current = face;
  }, [face]);

  useEffect(() => {
    if (!face.morphMeshes.length) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [face.morphMeshes.length]);

  useEffect(() => {
    if (!face.morphMeshes.length) return;
    if (getStageState().reducedMotion) return;

    let cancelled = false;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (!cancelled) fn();
      }, ms);
      timers.add(id);
    };
    const scheduleBlink = () => {
      later(() => {
        getStageState().dispatch({ type: "blink" });
        later(() => getStageState().dispatch({ type: "overlay-end" }), STAGE_TIMING.blinkMs);
        scheduleBlink();
      }, STAGE_TIMING.blinkGapMinMs + Math.random() * STAGE_TIMING.blinkGapSpanMs);
    };
    const scheduleWink = () => {
      later(() => {
        getStageState().dispatch({ type: "wink" });
        later(() => getStageState().dispatch({ type: "overlay-end" }), STAGE_TIMING.winkMs);
        scheduleWink();
      }, STAGE_TIMING.winkGapMinMs + Math.random() * STAGE_TIMING.winkGapSpanMs);
    };
    scheduleBlink();
    scheduleWink();
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [face.morphMeshes.length]);

  useFrame((_, delta) => {
    const meshes = faceRef.current.morphMeshes;
    if (!meshes.length) return;

    const state = getStageState();
    if (state.paused) return;

    const expressionName = activeExpression(state);
    const target: Record<string, number> = {
      ...(ARKIT_EXPRESSIONS[expressionName] ?? ARKIT_EXPRESSIONS.Neutral),
    };

    if (state.overlay === "blink") {
      target.eyeBlinkLeft = 1;
      target.eyeBlinkRight = 1;
    } else if (state.overlay === "wink") {
      target.eyeBlinkLeft = 1;
      target.mouthSmileLeft = Math.max(target.mouthSmileLeft ?? 0, 0.45);
      target.mouthSmileRight = Math.max(target.mouthSmileRight ?? 0, 0.45);
    }

    const k = 1 - Math.exp(-delta * 10);
    const keys = new Set([...Object.keys(current.current), ...Object.keys(target)]);

    for (const key of keys) {
      const next = target[key] ?? 0;
      const prev = current.current[key] ?? 0;
      const eased = prev + (next - prev) * k;
      if (eased < 0.001 && next === 0) {
        if (prev !== 0) {
          current.current[key] = 0;
          for (const mesh of meshes) setMorph(mesh, key, 0);
        } else {
          delete current.current[key];
        }
        continue;
      }
      current.current[key] = eased;
      for (const mesh of meshes) setMorph(mesh, key, eased);
    }

    const clip = activeBodyClip(state);
    const head = faceRef.current.head;
    const presenting = state.workMode === "present";
    const allowGaze =
      !state.reducedMotion &&
      (presenting || state.presence !== "speaking") &&
      EYE_CONTACT_MOVES.has(clip);

    if (!head || !allowGaze) {
      if (head) {
        head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, 0, 0.1);
        head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, 0, 0.1);
      }
      return;
    }

    // During a project talk, glance toward the slide (viewer's right).
    const yaw = presenting
      ? THREE.MathUtils.clamp(0.28 + pointer.current.x * 0.12, 0.12, 0.48)
      : THREE.MathUtils.clamp(pointer.current.x * 0.35, -0.44, 0.44);
    const pitch = THREE.MathUtils.clamp(pointer.current.y * 0.2, -0.26, 0.26);
    head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, yaw, 0.08);
    head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, pitch, 0.08);

    const { leftEye, rightEye } = faceRef.current;
    if (leftEye && rightEye) {
      leftEye.rotation.y = yaw * 0.35;
      rightEye.rotation.y = yaw * 0.35;
      leftEye.rotation.x = pitch * 0.35;
      rightEye.rotation.x = pitch * 0.35;
    }
  });
}
