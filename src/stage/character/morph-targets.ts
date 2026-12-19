import * as THREE from "three";

/** ARKit order used by Avatar Studio / Rocketbox GLBs (mesh.extras.targetNames). */
export const ARKIT_TARGET_NAMES = [
  "browDownLeft",
  "browDownRight",
  "browInnerUp",
  "browOuterUpLeft",
  "browOuterUpRight",
  "cheekPuff",
  "cheekSquintLeft",
  "cheekSquintRight",
  "eyeBlinkLeft",
  "eyeBlinkRight",
  "eyeLookDownLeft",
  "eyeLookDownRight",
  "eyeLookInLeft",
  "eyeLookInRight",
  "eyeLookOutLeft",
  "eyeLookOutRight",
  "eyeLookUpLeft",
  "eyeLookUpRight",
  "eyeSquintLeft",
  "eyeSquintRight",
  "eyeWideLeft",
  "eyeWideRight",
  "jawForward",
  "jawLeft",
  "jawOpen",
  "jawRight",
  "mouthClose",
  "mouthDimpleLeft",
  "mouthDimpleRight",
  "mouthFrownLeft",
  "mouthFrownRight",
  "mouthFunnel",
  "mouthLeft",
  "mouthLowerDownLeft",
  "mouthLowerDownRight",
  "mouthPressLeft",
  "mouthPressRight",
  "mouthPucker",
  "mouthRight",
  "mouthRollLower",
  "mouthRollUpper",
  "mouthShrugLower",
  "mouthShrugUpper",
  "mouthSmileLeft",
  "mouthSmileRight",
  "mouthStretchLeft",
  "mouthStretchRight",
  "mouthUpperUpLeft",
  "mouthUpperUpRight",
  "noseSneerLeft",
  "noseSneerRight",
  "tongueOut",
] as const;

function readEmbeddedNames(mesh: THREE.Mesh): string[] | null {
  const fromUser =
    (mesh.userData?.targetNames as string[] | undefined) ||
    (mesh.geometry?.userData?.targetNames as string[] | undefined);
  if (Array.isArray(fromUser) && fromUser.length) return fromUser;
  return null;
}

/** Ensure morphTargetDictionary has ARKit names (Three may omit mesh.extras.targetNames). */
export function bindMorphTargetNames(mesh: THREE.Mesh) {
  if (!mesh.morphTargetInfluences?.length) return false;
  const count = mesh.morphTargetInfluences.length;

  // Prefer an existing dictionary from the loader when it already covers every target.
  const existing = mesh.morphTargetDictionary;
  if (existing && Object.keys(existing).length >= count) return true;

  const named = readEmbeddedNames(mesh);
  const names =
    named && named.length === count
      ? named
      : count === ARKIT_TARGET_NAMES.length
        ? [...ARKIT_TARGET_NAMES]
        : null;
  if (!names) return false;

  mesh.morphTargetDictionary = Object.fromEntries(names.map((name, index) => [name, index]));
  return true;
}

export function collectMorphMeshes(root: THREE.Object3D) {
  const meshes: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.morphTargetInfluences?.length) return;
    // Face shapes live on body/skin; skipping hair/outfit avoids broken morph programs.
    if (!/^(Body|Skin_original)$/i.test(mesh.name)) return;
    if (bindMorphTargetNames(mesh)) meshes.push(mesh);
  });
  return meshes;
}

export function setMorph(mesh: THREE.Mesh, name: string, value: number) {
  const index = mesh.morphTargetDictionary?.[name];
  if (index === undefined || !mesh.morphTargetInfluences) return;
  mesh.morphTargetInfluences[index] = value;
}
