/**
 * Avatar-Studio-parity performance vocabulary for PRERNAVERSE.
 *
 * Source reference: https://memoriesrohit.github.io/avatar-studio/
 * (moves + ARKit facial expression mixes). Appearance stays Prerna —
 * only the behavior vocabulary is mirrored; do not swap in Sophia/Rocketbox meshes.
 */

export const BODY_MOVES = [
  "Idle",
  "Walk",
  "Wave",
  "Talk",
  "Listen",
  "Confident",
  "Argue",
  "Cheer",
  "Laugh",
  "Drink",
  "Clap",
  "Think",
  "Shrug",
  "Phone",
  "Point",
] as const;

export type BodyClipName = (typeof BODY_MOVES)[number];

export const LOOPING_BODY_CLIPS = [
  "Idle",
  "Walk",
  "Talk",
  "Listen",
  "Think",
  "Confident",
  "Argue",
  "Phone",
] as const;

export const ONE_SHOT_BODY_CLIPS = [
  "Wave",
  "Cheer",
  "Laugh",
  "Drink",
  "Clap",
  "Shrug",
  "Point",
] as const;

export type FaceExpressionName =
  | "Neutral"
  | "Smile"
  | "Big laugh"
  | "Excited"
  | "Confident"
  | "Serious"
  | "Surprised"
  | "Angry"
  | "Sad"
  | "Wink";

const both = (left: string, right: string, value: number) => ({
  [left]: value,
  [right]: value,
});

/** ARKit-style morph mixes (Avatar Studio catalog parity). */
export const ARKIT_EXPRESSIONS: Record<FaceExpressionName, Record<string, number>> = {
  Neutral: {},
  Smile: {
    ...both("mouthSmileLeft", "mouthSmileRight", 0.85),
    ...both("cheekSquintLeft", "cheekSquintRight", 0.4),
    ...both("eyeSquintLeft", "eyeSquintRight", 0.2),
  },
  "Big laugh": {
    ...both("mouthSmileLeft", "mouthSmileRight", 0.9),
    jawOpen: 0.4,
    ...both("cheekSquintLeft", "cheekSquintRight", 0.55),
    ...both("eyeSquintLeft", "eyeSquintRight", 0.4),
    browInnerUp: 0.2,
    ...both("mouthUpperUpLeft", "mouthUpperUpRight", 0.25),
  },
  Excited: {
    ...both("mouthSmileLeft", "mouthSmileRight", 0.8),
    jawOpen: 0.35,
    browInnerUp: 0.5,
    ...both("browOuterUpLeft", "browOuterUpRight", 0.6),
    ...both("eyeWideLeft", "eyeWideRight", 0.4),
  },
  Confident: {
    ...both("mouthSmileLeft", "mouthSmileRight", 0.25),
    browOuterUpRight: 0.35,
    ...both("eyeSquintLeft", "eyeSquintRight", 0.2),
    ...both("mouthPressLeft", "mouthPressRight", 0.2),
  },
  Serious: {
    ...both("browDownLeft", "browDownRight", 0.45),
    ...both("mouthPressLeft", "mouthPressRight", 0.4),
    ...both("eyeSquintLeft", "eyeSquintRight", 0.2),
  },
  Surprised: {
    browInnerUp: 0.9,
    ...both("browOuterUpLeft", "browOuterUpRight", 0.9),
    ...both("eyeWideLeft", "eyeWideRight", 0.8),
    jawOpen: 0.35,
  },
  Angry: {
    ...both("browDownLeft", "browDownRight", 0.9),
    ...both("eyeSquintLeft", "eyeSquintRight", 0.4),
    ...both("noseSneerLeft", "noseSneerRight", 0.45),
    ...both("mouthPressLeft", "mouthPressRight", 0.5),
    ...both("mouthFrownLeft", "mouthFrownRight", 0.3),
  },
  Sad: {
    browInnerUp: 0.8,
    ...both("mouthFrownLeft", "mouthFrownRight", 0.6),
    ...both("eyeSquintLeft", "eyeSquintRight", 0.15),
    mouthShrugLower: 0.3,
  },
  Wink: {
    eyeBlinkLeft: 1,
    ...both("mouthSmileLeft", "mouthSmileRight", 0.45),
    cheekSquintLeft: 0.4,
  },
};

/** Default face when a move starts (Avatar Studio MOVE_EXPRESSION). */
export const MOVE_EXPRESSION: Partial<Record<BodyClipName, FaceExpressionName>> = {
  Idle: "Neutral",
  Walk: "Confident",
  Wave: "Smile",
  Talk: "Smile",
  Listen: "Neutral",
  Argue: "Angry",
  Laugh: "Big laugh",
  Drink: "Neutral",
  Confident: "Confident",
  Cheer: "Excited",
  Clap: "Smile",
  Think: "Serious",
  Shrug: "Neutral",
  Phone: "Smile",
  Point: "Confident",
};

/** If a clip is missing from the GLB, try these in order. */
export const BODY_CLIP_FALLBACKS: Partial<Record<BodyClipName, readonly BodyClipName[]>> = {
  Listen: ["Think", "Idle"],
  Walk: ["Idle"],
  Argue: ["Talk", "Confident", "Idle"],
  Cheer: ["Wave", "Clap", "Idle"],
  Laugh: ["Talk", "Idle"],
  Drink: ["Idle"],
  Clap: ["Wave", "Idle"],
  Shrug: ["Think", "Idle"],
  Phone: ["Talk", "Idle"],
  Confident: ["Idle"],
  // GLB has no Point clip — use Talk as base; Character overlays a procedural point pose.
  Point: ["Talk", "Idle"],
  Talk: ["Idle"],
  Think: ["Idle"],
  Wave: ["Idle"],
};

export function resolveAvailableClip(
  requested: BodyClipName,
  available: ReadonlySet<string> | readonly string[],
): BodyClipName {
  const set = available instanceof Set ? available : new Set(available);
  if (set.has(requested)) return requested;
  for (const alt of BODY_CLIP_FALLBACKS[requested] ?? []) {
    if (set.has(alt)) return alt;
  }
  if (set.has("Idle")) return "Idle";
  const first = [...set][0];
  return (first as BodyClipName) ?? "Idle";
}

/** Yaw (radians) the presenter's body turns toward the projection screen. */
export const PRESENT_BODY_TURN = 0.45;

const PRESENT_POINT_CYCLE_S = 6;

/** While presenting she points at the slide in short beats, then talks with her hands. */
export function isPresentPointBeat(elapsedSeconds: number) {
  const t = elapsedSeconds % PRESENT_POINT_CYCLE_S;
  return t > 0.5 && t < 2.6;
}

/** Moves calm enough to keep eye contact (Avatar Studio EYE_CONTACT set + Listen). */
export const EYE_CONTACT_MOVES = new Set<BodyClipName>([
  "Idle",
  "Talk",
  "Listen",
  "Wave",
  "Argue",
  "Confident",
  "Cheer",
  "Laugh",
  "Clap",
  "Shrug",
  "Point",
]);
