import { CHARACTER_CLIPS, type AvatarManifest, type CharacterClip } from "./types.ts";

export const AVATAR_MANIFEST_URL = "/avatar/manifest.json";

export function frameUrl(clip: CharacterClip, file: string) {
  const name = file.replace(/^\/+/, "").split("/").filter(Boolean).map(encodeURIComponent).join("/");
  return `/avatar/${clip}/${name}`;
}

/** Shipped idle still — used when manifest/clip frames are not ready yet. */
export const AVATAR_IDLE_FALLBACK_SRC = frameUrl("idle", "prerna avatar 1 idle.jfif");

export function parseAvatarManifest(value: unknown): AvatarManifest | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { format?: unknown; fps?: unknown; states?: unknown };
  if (record.format !== "webp-sequence") return null;
  const fps = typeof record.fps === "number" && record.fps > 0 ? record.fps : 12;
  const source = record.states && typeof record.states === "object" ? record.states : {};
  const states = {} as AvatarManifest["states"];

  for (const clip of CHARACTER_CLIPS) {
    const entry = (source as Record<string, unknown>)[clip];
    const frameList =
      entry && typeof entry === "object" && Array.isArray((entry as { frames?: unknown }).frames)
        ? (entry as { frames: unknown[] }).frames
        : [];
    const frames = frameList.filter((file): file is string => typeof file === "string" && file.length > 0);
    const loop = Boolean(entry && typeof entry === "object" && (entry as { loop?: unknown }).loop);
    states[clip] = { loop, frames };
  }

  return { format: "webp-sequence", fps, states };
}
