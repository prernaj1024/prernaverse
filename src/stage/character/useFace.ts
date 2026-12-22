"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getStageState } from "@/stage/store";
import { STAGE_TIMING, activeBodyClip, activeExpression } from "@/stage/machine";
import {
  ARKIT_EXPRESSIONS,
  EYE_CONTACT_MOVES,
  PRESENT_BODY_TURN,
  isPresentPointBeat,
} from "@/stage/character/performance";
import { setMorph } from "@/stage/character/morph-targets";

type FaceMeshes = {
  morphMeshes: THREE.Mesh[];
  head?: THREE.Object3D;
  leftEye?: THREE.Object3D;
  rightEye?: THREE.Object3D;
};

export type Gaze = { yaw: number; pitch: number };

/** After this long without pointer movement she looks back at the camera. */
const GAZE_IDLE_MS = 4000;

const _headWorld = new THREE.Vector3();
const _gazeEuler = new THREE.Euler();
const _gazeQuat = new THREE.Quaternion();
const _parentQuat = new THREE.Quaternion();
const _parentInv = new THREE.Quaternion();

export function useFace(_root: THREE.Object3D | null, face: FaceMeshes, presenter = false) {
  const pointer = useRef({ clientX: 0, clientY: 0, movedAt: -Infinity });
  const gaze = useRef<Gaze>({ yaw: 0, pitch: 0 });
  const faceRef = useRef(face);
  const current = useRef<Record<string, number>>({});
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    faceRef.current = face;
  }, [face]);

  useEffect(() => {
    if (!face.morphMeshes.length) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.clientX = event.clientX;
      pointer.current.clientY = event.clientY;
      pointer.current.movedAt = performance.now();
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

  useFrame(({ clock }, delta) => {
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

    let yaw = 0;
    let pitch = 0;
    if (head && allowGaze) {
      // Aim from her head's on-screen position, not the window centre.
      head.getWorldPosition(_headWorld);
      _headWorld.project(camera);
      const rect = gl.domElement.getBoundingClientRect();
      const headX = rect.left + ((_headWorld.x + 1) / 2) * rect.width;
      const headY = rect.top + ((1 - _headWorld.y) / 2) * rect.height;
      const idle = performance.now() - pointer.current.movedAt > GAZE_IDLE_MS;
      const dx = idle ? 0 : (pointer.current.clientX - headX) / (window.innerWidth / 2);
      const dy = idle ? 0 : (headY - pointer.current.clientY) / (window.innerHeight / 2);

      if (presenter && presenting) {
        // Her body already faces the slide: look at it while pointing, otherwise back at the viewer.
        const atSlide = state.presence === "speaking" && isPresentPointBeat(clock.elapsedTime);
        yaw = atSlide ? 0.15 : THREE.MathUtils.clamp(-PRESENT_BODY_TURN * 0.8 + dx * 0.12, -0.5, -0.2);
      } else if (presenting) {
        yaw = THREE.MathUtils.clamp(0.28 + dx * 0.12, 0.12, 0.48);
      } else {
        yaw = THREE.MathUtils.clamp(dx * 0.5, -0.5, 0.5);
      }
      pitch = THREE.MathUtils.clamp(dy * 0.3, -0.25, 0.25);
    }
    const g = 1 - Math.exp(-delta * 5);
    gaze.current.yaw += (yaw - gaze.current.yaw) * g;
    gaze.current.pitch += (pitch - gaze.current.pitch) * g;
  });

  return gaze;
}

/** Rotate a bone by a world-space yaw/pitch; the rig's bone axes are not aligned with the world. */
function turnInWorld(bone: THREE.Object3D, yaw: number, pitch: number) {
  const parent = bone.parent;
  if (!parent) return;
  parent.updateWorldMatrix(true, false);
  parent.getWorldQuaternion(_parentQuat);
  // Up is -X in world space because she faces +Z toward the camera.
  _gazeEuler.set(-pitch, yaw, 0, "YXZ");
  _gazeQuat.setFromEuler(_gazeEuler);
  _gazeQuat.premultiply(_parentInv.copy(_parentQuat).invert()).multiply(_parentQuat);
  bone.quaternion.premultiply(_gazeQuat);
}

/** Layer the gaze on top of the animation pose; call after the mixer has updated this frame. */
export function applyGaze(face: FaceMeshes, gaze: Gaze) {
  const { head, leftEye, rightEye } = face;
  if (Math.abs(gaze.yaw) < 1e-4 && Math.abs(gaze.pitch) < 1e-4) return;
  if (head) turnInWorld(head, gaze.yaw, gaze.pitch);  if (leftEye) turnInWorld(leftEye, gaze.yaw * 0.35, gaze.pitch * 0.35);
  if (rightEye) turnInWorld(rightEye, gaze.yaw * 0.35, gaze.pitch * 0.35);
}
