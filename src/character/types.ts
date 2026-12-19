export const CHARACTER_CLIPS = [
  "idle",
  "greeting",
  "blink",
  "wink",
  "listening",
  "thinking",
  "speaking",
] as const;

export type CharacterClip = (typeof CHARACTER_CLIPS)[number];

export type CharacterPresence = "idle" | "listening" | "thinking" | "speaking";

export type CharacterOverlay = "none" | "blink" | "wink";

export type AssistantSignal = "idle" | "listening" | "thinking" | "speaking";

export type Gaze = {
  x: number;
  y: number;
};

export type CharacterEvent =
  | { type: "pointer"; inside: boolean }
  | { type: "greet" }
  | { type: "blink" }
  | { type: "wink" }
  | { type: "overlay-end" }
  | { type: "greeting-end" }
  | { type: "assistant"; signal: AssistantSignal };

export type CharacterControllerState = {
  presence: CharacterPresence;
  greeting: boolean;
  overlay: CharacterOverlay;
  pointerInside: boolean;
};

export type AvatarClipManifest = {
  loop: boolean;
  frames: string[];
};

export type AvatarManifest = {
  format: "webp-sequence";
  fps: number;
  states: Record<CharacterClip, AvatarClipManifest>;
};
