import {
  BODY_MOVES,
  LOOPING_BODY_CLIPS,
  ONE_SHOT_BODY_CLIPS,
  type BodyClipName,
} from "@/stage/character/performance";

export const MODEL_VERSION = "v1" as const;
/** Bump when replacing stand-in GLBs so drei/three caches do not keep a failed parse. */
export const MODEL_CACHE_KEY = "face-gestures-1" as const;

export const MODEL_PATHS = {
  desktop: `/stage/${MODEL_VERSION}/prerna.desktop.glb?v=${MODEL_CACHE_KEY}`,
  mobile: `/stage/${MODEL_VERSION}/prerna.mobile.glb?v=${MODEL_CACHE_KEY}`,
} as const;

export const VISEMES = [
  "viseme_sil",
  "viseme_PP",
  "viseme_FF",
  "viseme_TH",
  "viseme_DD",
  "viseme_kk",
  "viseme_CH",
  "viseme_SS",
  "viseme_nn",
  "viseme_RR",
  "viseme_aa",
  "viseme_E",
  "viseme_I",
  "viseme_O",
  "viseme_U",
] as const;

export type VisemeName = (typeof VISEMES)[number];

/** Core morphs + ARKit expression shapes used by Avatar-Studio-parity faces. */
export const FACE_MORPHS = [
  ...VISEMES,
  "eyeBlinkLeft",
  "eyeBlinkRight",
  "jawOpen",
  "mouthSmileLeft",
  "mouthSmileRight",
  "browInnerUp",
  "browDownLeft",
  "browDownRight",
  "browOuterUpLeft",
  "browOuterUpRight",
  "eyeSquintLeft",
  "eyeSquintRight",
  "eyeWideLeft",
  "eyeWideRight",
  "cheekSquintLeft",
  "cheekSquintRight",
  "mouthPressLeft",
  "mouthPressRight",
  "mouthFrownLeft",
  "mouthFrownRight",
  "mouthUpperUpLeft",
  "mouthUpperUpRight",
  "noseSneerLeft",
  "noseSneerRight",
  "mouthShrugLower",
] as const;

export type FaceMorphName = (typeof FACE_MORPHS)[number];

/** Full body performance set (Avatar Studio moves + Listen/Point for the assistant). */
export const BODY_CLIPS = BODY_MOVES;
export type { BodyClipName };
export { LOOPING_BODY_CLIPS, ONE_SHOT_BODY_CLIPS };

export const REQUIRED_BONES = [
  "Hips",
  "Spine",
  "Spine1",
  "Spine2",
  "Neck",
  "Head",
  "LeftEye",
  "RightEye",
] as const;

export const MODEL_BUDGET = {
  desktop: {
    // Raised for Rocketbox stand-in (~11MB); tighten again when Prerna mesh ships.
    maxBytes: 16 * 1024 * 1024,
    maxTriangles: 200_000,
  },
  mobile: {
    maxBytes: 16 * 1024 * 1024,
    maxTriangles: 200_000,
  },
  maxMaterials: 24,
  maxTextureEdge: 2048,
} as const;

export type ModelIssue = {
  level: "error" | "pending";
  scope: string;
  message: string;
};
