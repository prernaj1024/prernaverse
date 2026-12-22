"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { MODEL_PATHS } from "@/stage/character/model-contract";
import { collectMorphMeshes } from "@/stage/character/morph-targets";
import { PRESENT_BODY_TURN, isPresentPointBeat } from "@/stage/character/performance";
import { applyGaze, useFace } from "@/stage/character/useFace";
import { useLipSync } from "@/stage/character/useLipSync";
import { getStageState, useStageStore } from "@/stage/store";
import type { VisemeTrack } from "@/voice/types";

const _e = new THREE.Euler();
const _qOff = new THREE.Quaternion();

function boneNameMatches(boneName: string, shortName: string) {
  return (
    boneName === shortName ||
    boneName.endsWith(`:${shortName}`) ||
    boneName.endsWith(`_${shortName}`) ||
    boneName.endsWith(shortName)
  );
}

function findBone(root: THREE.Object3D, name: string) {
  let found: THREE.Object3D | undefined;
  root.traverse((obj) => {
    if (found) return;
    if (boneNameMatches(obj.name, name)) found = obj;
  });
  return found;
}

function prepareScene(scene: THREE.Object3D) {
  const hide = /Top_shirt|Top_tee|Skin_shirt|Skin_tee|Outfit_formal|Skin_formal/;

  scene.traverse((obj) => {
    if (hide.test(obj.name)) {
      obj.visible = false;
      return;
    }
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    mesh.visible = true;
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    if (obj.name === "Trousers" || obj.name === "Shoes") {
      mesh.material = new THREE.MeshStandardMaterial({
        color: obj.name === "Shoes" ? "#0c0d10" : "#14161c",
        roughness: 0.55,
        metalness: 0.12,
        side: THREE.DoubleSide,
      });
      return;
    }

    const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const nextMats = source.map((mat) => {
      if (!mat) return mat;
      const cloned = mat.clone() as THREE.MeshStandardMaterial;
      cloned.visible = true;
      if (cloned.map) {
        cloned.map = cloned.map.clone();
        cloned.map.colorSpace = THREE.SRGBColorSpace;
        cloned.map.needsUpdate = true;
      }
      if (obj.name === "Hair") {
        cloned.transparent = false;
        cloned.alphaTest = 0.45;
        cloned.depthWrite = true;
        cloned.side = THREE.DoubleSide;
        if (!cloned.map) cloned.color = new THREE.Color("#1a1410");
      } else {
        cloned.transparent = false;
        cloned.opacity = 1;
        cloned.depthWrite = true;
      }
      cloned.needsUpdate = true;
      return cloned;
    });
    mesh.material = nextMats.length === 1 ? nextMats[0]! : nextMats;
  });
}

/** Point has no GLB clip — light additive left-arm raise after Idle/Talk. */
function applyProceduralPoint(
  bones: {
    LeftShoulder?: THREE.Object3D;
    LeftArm?: THREE.Object3D;
    LeftForeArm?: THREE.Object3D;
    LeftHand?: THREE.Object3D;
  },
  weight: number,
) {
  if (weight < 0.01) return;
  const w = Math.min(1, weight);
  const mul = (bone: THREE.Object3D | undefined, x: number, y: number, z: number) => {
    if (!bone) return;
    _e.set(x * w, y * w, z * w);
    _qOff.setFromEuler(_e);
    bone.quaternion.multiply(_qOff);
  };
  mul(bones.LeftShoulder, 0.05, -0.12, -0.22);
  mul(bones.LeftArm, -0.06, -0.22, -0.85);
  mul(bones.LeftForeArm, 0.06, -0.06, -0.22);
  mul(bones.LeftHand, 0.03, -0.14, -0.06);
}

/**
 * Idle always plays. Wave / Talk are weighted on the same mixer (never stopAllAction —
 * swapping to Wave alone blanks this skinned mesh). Point is a light bone overlay.
 * Face morphs + lip-sync run via useFace / useLipSync.
 */
function CharacterModel({
  gltf,
  cloneScene,
  track,
  getTime,
  speaking,
}: {
  gltf: GLTF;
  cloneScene: boolean;
  track: VisemeTrack | null;
  getTime: () => number;
  speaking: boolean;
}) {
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const idleAction = useRef<THREE.AnimationAction | null>(null);
  const waveAction = useRef<THREE.AnimationAction | null>(null);
  const talkAction = useRef<THREE.AnimationAction | null>(null);
  const waveBlend = useRef(0);
  const pointBlend = useRef(0);
  const talkBlend = useRef(0);
  const turnBlend = useRef(0);
  const turnRef = useRef<THREE.Group>(null);
  const waveLatch = useRef(false);

  const scene = useMemo(() => {
    const root = cloneSkinned(gltf.scene) as THREE.Object3D;
    prepareScene(root);
    return root;
  }, [gltf]);

  const face = useMemo(() => {
    const morphMeshes = collectMorphMeshes(scene);
    return {
      morphMeshes,
      head: findBone(scene, "Head"),
      leftEye: findBone(scene, "LeftEye"),
      rightEye: findBone(scene, "RightEye"),
    };
  }, [scene]);

  const pointRig = useMemo(() => {
    const meshes: THREE.SkinnedMesh[] = [];
    scene.traverse((obj) => {
      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(obj as THREE.SkinnedMesh);
    });
    const skinned =
      meshes.find((m) => m.visible && m.name === "Body") ||
      meshes.find((m) => m.visible) ||
      meshes[0] ||
      null;
    const skeleton = skinned?.skeleton ?? null;
    const fromSkel = (name: string) =>
      skeleton?.bones.find((b) => boneNameMatches(b.name, name)) || findBone(scene, name);
    return {
      bones: {
        LeftShoulder: fromSkel("LeftShoulder"),
        LeftArm: fromSkel("LeftArm"),
        LeftForeArm: fromSkel("LeftForeArm"),
        LeftHand: fromSkel("LeftHand"),
      },
      skeleton,
    };
  }, [scene]);

  const gaze = useFace(scene, face, cloneScene);
  useLipSync(face.morphMeshes, track, getTime, speaking);

  useEffect(() => {
    useStageStore.getState().dispatch({ type: "load-progress", value: 1 });
    getStageState().dispatch({ type: "ready3d" });
    if (getStageState().paused) getStageState().dispatch({ type: "pause", value: false });
  }, []);

  useEffect(() => {
    const clips = gltf.animations ?? [];
    const idleClip = clips.find((c) => c.name === "Idle") || clips[0];
    if (!idleClip) return;

    const mixer = new THREE.AnimationMixer(scene);
    mixerRef.current = mixer;

    const idle = mixer.clipAction(idleClip);
    idle.reset().setLoop(THREE.LoopRepeat, Infinity).play();
    idle.setEffectiveWeight(1);
    idleAction.current = idle;

    const waveClip = clips.find((c) => c.name === "Wave");
    if (waveClip) {
      const wave = mixer.clipAction(waveClip);
      // One-shot wave reads clearer than a looping T-pose cycle.
      wave.reset().setLoop(THREE.LoopOnce, 1);
      wave.clampWhenFinished = true;
      wave.setEffectiveWeight(0);
      wave.play();
      waveAction.current = wave;
    }

    const talkClip = clips.find((c) => c.name === "Talk");
    if (talkClip) {
      const talk = mixer.clipAction(talkClip);
      talk.reset().setLoop(THREE.LoopRepeat, Infinity).play();
      talk.setEffectiveWeight(0);
      talkAction.current = talk;
    }

    return () => {
      mixer.stopAllAction();
      if (mixerRef.current === mixer) mixerRef.current = null;
      idleAction.current = null;
      waveAction.current = null;
      talkAction.current = null;
      waveLatch.current = false;
    };
  }, [scene, gltf.animations]);

  useFrame(({ clock }, delta) => {
    const state = getStageState();
    const ease = (want: boolean, current: number, up: number, down: number) =>
      THREE.MathUtils.lerp(current, want ? 1 : 0, 1 - Math.exp(-(want ? up : down) * delta));

    const presenter = cloneScene && state.workMode === "present";
    turnBlend.current = ease(presenter && !state.reducedMotion, turnBlend.current, 3, 3);
    if (turnRef.current) turnRef.current.rotation.y = turnBlend.current * PRESENT_BODY_TURN;

    if (state.paused || state.reducedMotion) {
      waveBlend.current = ease(false, waveBlend.current, 8, 5);
      pointBlend.current = ease(false, pointBlend.current, 8, 5);
      talkBlend.current = ease(false, talkBlend.current, 8, 5);
    } else {
      const wantWave = state.greeting || state.gesture === "Wave";
      // Every slide line carries Point; the presenter turns that into beats instead of a held arm.
      const wantPoint = presenter
        ? state.presence === "speaking" && !wantWave && isPresentPointBeat(clock.elapsedTime)
        : state.gesture === "Point";
      const wantTalk =
        !wantWave &&
        !wantPoint &&
        (state.gesture === "Talk" ||
          state.presence === "speaking" ||
          state.gesture === "Think" ||
          state.gesture === "Listen");

      // Softer ease-in so Wave doesn't snap into a hard T-pose.
      waveBlend.current = ease(wantWave, waveBlend.current, 7, 5);
      pointBlend.current = ease(wantPoint, pointBlend.current, 8, 5);
      talkBlend.current = ease(wantTalk, talkBlend.current, 6, 4.5);

      // Retrigger Wave from the start each greeting / Wave line.
      if (wantWave && !waveLatch.current && waveAction.current) {
        waveLatch.current = true;
        waveAction.current.reset().setEffectiveWeight(0).fadeIn(0.2).play();
      } else if (!wantWave) {
        waveLatch.current = false;
      }
    }

    const wWave = waveBlend.current;
    const wTalk = talkBlend.current;
    const wPoint = pointBlend.current;
    // Soften full Wave (was stiff at 1.0) but keep it readable on camera.
    const waveW = wWave * 0.9;
    const talkW = wTalk * 0.72 * (1 - wWave);
    const idleW = Math.max(0.22, 1 - Math.max(waveW, talkW) * 0.78);

    if (idleAction.current) {
      idleAction.current.enabled = true;
      idleAction.current.setEffectiveWeight(idleW);
    }
    if (waveAction.current) {
      waveAction.current.enabled = true;
      waveAction.current.setEffectiveWeight(waveW);
    }
    if (talkAction.current) {
      talkAction.current.enabled = true;
      talkAction.current.setEffectiveWeight(talkW);
    }

    if (!state.paused && mixerRef.current) {
      mixerRef.current.update(delta);
      // The mixer rewrites head/eye rotation every frame, so gaze must be layered after it.
      applyGaze(face, gaze.current);
    }

    if (wPoint > 0.01 && !state.reducedMotion) {
      applyProceduralPoint(pointRig.bones, wPoint);
      pointRig.skeleton?.update();
    }
  });

  return (
    <group ref={turnRef}>
      <primitive object={scene} />
    </group>
  );
}

function CharacterLoader({
  cloneScene,
  track,
  getTime,
  speaking,
}: {
  cloneScene: boolean;
  track: VisemeTrack | null;
  getTime: () => number;
  speaking: boolean;
}) {
  const gltf = useLoader(GLTFLoader, MODEL_PATHS.desktop) as GLTF;
  return (
    <CharacterModel
      gltf={gltf}
      cloneScene={cloneScene}
      track={track}
      getTime={getTime}
      speaking={speaking}
    />
  );
}

export function resetCharacterModelCache() {
  try {
    useLoader.clear(GLTFLoader, MODEL_PATHS.desktop);
  } catch {
    // ignore
  }
}

export function Character({
  track,
  getTime,
  speaking,
  cloneScene = false,
}: {
  track: VisemeTrack | null;
  getTime: () => number;
  speaking: boolean;
  cloneScene?: boolean;
}) {
  useEffect(() => {
    useStageStore.getState().dispatch({ type: "load-progress", value: 0.05 });
  }, []);

  return (
    <Suspense fallback={null}>
      <CharacterLoader
        cloneScene={cloneScene}
        track={track}
        getTime={getTime}
        speaking={speaking}
      />
    </Suspense>
  );
}
