import type { VisemeName } from "@/stage/character/model-contract";
import type { VisemeCue, VisemeTrack } from "@/voice/types";

/** Rough letter → Oculus viseme map for live TTS (not MFA-accurate). */
const LETTER_VISEME: Record<string, VisemeName> = {
  a: "viseme_aa",
  e: "viseme_E",
  i: "viseme_I",
  o: "viseme_O",
  u: "viseme_U",
  y: "viseme_I",
  b: "viseme_PP",
  p: "viseme_PP",
  m: "viseme_PP",
  f: "viseme_FF",
  v: "viseme_FF",
  t: "viseme_DD",
  d: "viseme_DD",
  n: "viseme_nn",
  l: "viseme_nn",
  s: "viseme_SS",
  z: "viseme_SS",
  c: "viseme_SS",
  k: "viseme_kk",
  g: "viseme_kk",
  q: "viseme_kk",
  x: "viseme_kk",
  r: "viseme_RR",
  w: "viseme_U",
  h: "viseme_aa",
  j: "viseme_CH",
  ch: "viseme_CH",
  th: "viseme_TH",
  sh: "viseme_CH",
};

function visemeForChunk(chunk: string): VisemeName {
  const lower = chunk.toLowerCase();
  if (lower.startsWith("th")) return "viseme_TH";
  if (lower.startsWith("ch") || lower.startsWith("sh")) return "viseme_CH";
  const letter = lower[0] ?? "";
  return LETTER_VISEME[letter] ?? "viseme_aa";
}

/**
 * Build a lightweight VisemeTrack from spoken text and audio duration.
 * Good enough for live replies; recorded lines keep MFA/JSON tracks.
 */
export function approxVisemesFromText(
  id: string,
  text: string,
  durationSec: number,
): VisemeTrack {
  const duration = Math.max(0.6, durationSec);
  const words = text.trim().split(/\s+/).filter(Boolean);
  const visemes: VisemeCue[] = [{ t: 0, viseme: "viseme_sil" }];

  if (!words.length) {
    visemes.push({ t: duration, viseme: "viseme_sil" });
    return { id, duration, visemes, sentences: [{ t: 0, end: duration, text }] };
  }

  const usable = duration * 0.92;
  const slot = usable / words.length;
  let t = 0.04;

  for (const word of words) {
    const chunks = word.replace(/[^a-zA-Z']/g, "").match(/.{1,2}/g) ?? ["a"];
    const step = Math.max(0.05, slot / Math.max(1, chunks.length));
    for (const chunk of chunks) {
      visemes.push({ t, viseme: visemeForChunk(chunk) });
      t += step;
      if (t >= duration - 0.08) break;
    }
    if (t < duration - 0.1) {
      visemes.push({ t, viseme: "viseme_sil" });
      t += Math.min(0.06, step * 0.4);
    }
  }

  visemes.push({ t: duration, viseme: "viseme_sil" });

  return {
    id,
    duration,
    visemes,
    sentences: [{ t: 0, end: duration, text }],
  };
}
