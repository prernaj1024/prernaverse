"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { VISEMES } from "@/stage/character/model-contract";
import { setMorph } from "@/stage/character/morph-targets";
import { getStageState } from "@/stage/store";
import { emptyMorphWeights, sampleVisemes } from "@/voice/viseme-timeline";
import type { VisemeTrack } from "@/voice/types";

/** This Rocketbox stand-in exposes ARKit shapes, not Oculus viseme_* targets. */
const ARKIT_MOUTH = [
  "jawOpen",
  "mouthClose",
  "mouthFunnel",
  "mouthPucker",
  "mouthSmileLeft",
  "mouthSmileRight",
  "mouthLowerDownLeft",
  "mouthLowerDownRight",
  "mouthUpperUpLeft",
  "mouthUpperUpRight",
  "mouthPressLeft",
  "mouthPressRight",
] as const;

function applyArkitFromVisemes(
  mesh: THREE.Mesh,
  weights: ReturnType<typeof emptyMorphWeights>,
) {
  const aa = weights.viseme_aa;
  const e = weights.viseme_E;
  const i = weights.viseme_I;
  const o = weights.viseme_O;
  const u = weights.viseme_U;
  const pp = weights.viseme_PP;
  const ff = weights.viseme_FF;
  const th = weights.viseme_TH;
  const dd = weights.viseme_DD;
  const ch = weights.viseme_CH;
  const ss = weights.viseme_SS;

  const jaw = Math.min(
    1,
    weights.jawOpen + aa * 0.35 + o * 0.28 + e * 0.18 + i * 0.12 + u * 0.2,
  );
  setMorph(mesh, "jawOpen", jaw);

  const funnel = Math.min(1, o * 0.55 + u * 0.7 + ch * 0.25);
  const pucker = Math.min(1, u * 0.65 + ff * 0.35 + o * 0.2);
  const smile = Math.min(1, e * 0.35 + i * 0.45 + ss * 0.15);
  const press = Math.min(1, pp * 0.85 + ff * 0.4);
  const lower = Math.min(1, aa * 0.35 + dd * 0.25 + th * 0.2);
  const upper = Math.min(1, ff * 0.3 + th * 0.25 + ss * 0.2);
  const close = Math.min(1, pp * 0.55 + weights.viseme_sil * 0.2);

  setMorph(mesh, "mouthFunnel", funnel);
  setMorph(mesh, "mouthPucker", pucker);
  setMorph(mesh, "mouthSmileLeft", smile);
  setMorph(mesh, "mouthSmileRight", smile);
  setMorph(mesh, "mouthPressLeft", press);
  setMorph(mesh, "mouthPressRight", press);
  setMorph(mesh, "mouthLowerDownLeft", lower);
  setMorph(mesh, "mouthLowerDownRight", lower);
  setMorph(mesh, "mouthUpperUpLeft", upper);
  setMorph(mesh, "mouthUpperUpRight", upper);
  setMorph(mesh, "mouthClose", close);

  // Still set named visemes if a future mesh ships them.
  for (const name of VISEMES) setMorph(mesh, name, weights[name]);
}

export function useLipSync(
  meshes: THREE.Mesh[],
  track: VisemeTrack | null,
  getTime: () => number,
  active: boolean,
) {
  const weights = useRef(emptyMorphWeights());

  useEffect(() => {
    if (!active) {
      weights.current = emptyMorphWeights();
      for (const mesh of meshes) {
        for (const name of VISEMES) setMorph(mesh, name, 0);
        for (const name of ARKIT_MOUTH) setMorph(mesh, name, 0);
      }
    }
  }, [active, meshes]);

  // Subscribe after useFace so jaw/mouth win while speaking.
  useFrame(() => {
    if (!active || !track) return;
    const state = getStageState();
    if (state.paused) return;
    weights.current = sampleVisemes(track, getTime(), weights.current);
    for (const mesh of meshes) applyArkitFromVisemes(mesh, weights.current);
  });
}
