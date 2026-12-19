import { CHARACTER_CLIPS, type CharacterClip } from "./types.ts";

export const AVATAR_FPS = 12;
export const AVATAR_WIDTH = 1080;
export const AVATAR_HEIGHT = 1350;

export const AVATAR_CLIP_CONTRACT: Record<CharacterClip, { loop: boolean; frames: number }> = {
  idle: { loop: true, frames: 24 },
  listening: { loop: true, frames: 24 },
  thinking: { loop: true, frames: 24 },
  speaking: { loop: true, frames: 24 },
  greeting: { loop: false, frames: 17 },
  wink: { loop: false, frames: 3 },
  blink: { loop: false, frames: 2 },
};

export const AVATAR_FRAME_TOTAL = CHARACTER_CLIPS.reduce(
  (sum, clip) => sum + AVATAR_CLIP_CONTRACT[clip].frames,
  0,
);

export type AvatarIssue = {
  level: "error" | "pending";
  scope: string;
  message: string;
};

export function frameFileName(index: number) {
  return `frame-${String(index).padStart(3, "0")}.webp`;
}

export function clipContractIssues(
  clip: CharacterClip,
  frames: readonly string[],
  loop: boolean,
): AvatarIssue[] {
  const contract = AVATAR_CLIP_CONTRACT[clip];

  if (frames.length === 0) {
    return [
      {
        level: "pending",
        scope: clip,
        message: `${clip} has no frames yet. It needs ${contract.frames} still WebP frames before it can replace the illustration.`,
      },
    ];
  }

  const issues: AvatarIssue[] = [];

  if (loop !== contract.loop) {
    issues.push({
      level: "error",
      scope: clip,
      message: `${clip} must ${contract.loop ? "loop" : "play once"}. The manifest marks loop as ${String(loop)}.`,
    });
  }

  if (frames.length !== contract.frames) {
    issues.push({
      level: "error",
      scope: clip,
      message: `${clip} lists ${frames.length} frames. It needs exactly ${contract.frames}, in order, and no extras.`,
    });
  }

  frames.forEach((file, index) => {
    const expected = frameFileName(index + 1);
    if (file !== expected) {
      issues.push({
        level: "error",
        scope: clip,
        message: `${clip} position ${index + 1} must be the file ${expected}. Found "${file}". Playback follows this list order, not alphabetical sorting.`,
      });
    }
  });

  return issues;
}

export function playableFrameNames(
  clip: CharacterClip,
  frames: readonly string[],
  loop: boolean,
  fps: number,
): string[] {
  if (fps !== AVATAR_FPS) return [];
  const issues = clipContractIssues(clip, frames, loop);
  if (frames.length === 0 || issues.some((issue) => issue.level === "error")) return [];
  return [...frames];
}
