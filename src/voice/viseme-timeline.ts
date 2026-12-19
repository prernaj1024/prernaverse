import type { VisemeName } from "@/stage/character/model-contract";
import { VISEMES } from "@/stage/character/model-contract";
import type { VisemeTrack } from "@/voice/types";

const LOOKAHEAD = 0.04;
const CROSSFADE = 0.06;
const END_FADE = 0.12;
const SMOOTH = 20;

const VISEME_STRENGTH: Record<VisemeName, number> = {
  viseme_sil: 0,
  viseme_PP: 1,
  viseme_FF: 0.95,
  viseme_TH: 0.8,
  viseme_DD: 0.75,
  viseme_kk: 0.7,
  viseme_CH: 0.85,
  viseme_SS: 0.8,
  viseme_nn: 0.7,
  viseme_RR: 0.75,
  viseme_aa: 0.9,
  viseme_E: 0.85,
  viseme_I: 0.8,
  viseme_O: 0.9,
  viseme_U: 0.85,
};

const VOWELS = new Set<VisemeName>(["viseme_aa", "viseme_E", "viseme_I", "viseme_O", "viseme_U"]);
const CLOSURES = new Set<VisemeName>(["viseme_PP", "viseme_FF"]);

export type MorphWeights = Record<VisemeName, number> & { jawOpen: number };

export function emptyMorphWeights(): MorphWeights {
  const weights = { jawOpen: 0 } as MorphWeights;
  for (const name of VISEMES) weights[name] = 0;
  return weights;
}

function cueAt(track: VisemeTrack, time: number) {
  const cues = track.visemes;
  if (!cues.length) return { current: null as (typeof cues)[number] | null, next: null as (typeof cues)[number] | null };
  let current = cues[0];
  let next = cues[1] ?? null;
  for (let i = 0; i < cues.length; i++) {
    if (cues[i].t <= time) {
      current = cues[i];
      next = cues[i + 1] ?? null;
    } else break;
  }
  return { current, next };
}

export function sampleVisemes(track: VisemeTrack, time: number, previous: MorphWeights): MorphWeights {
  const weights = emptyMorphWeights();
  if (time < 0) return weights;

  if (time >= track.duration) {
    const fade = Math.max(0, 1 - (time - track.duration) / END_FADE);
    for (const name of VISEMES) weights[name] = previous[name] * fade;
    weights.jawOpen = previous.jawOpen * fade;
    return weights;
  }

  const sampleTime = time + LOOKAHEAD;
  const { current, next } = cueAt(track, sampleTime);
  if (!current) return weights;

  const currentStrength = VISEME_STRENGTH[current.viseme];
  let blend = 1;
  if (next) {
    const span = Math.max(0.001, Math.min(CROSSFADE, (next.t - current.t) * 0.5));
    const intoNext = sampleTime - (next.t - span);
    if (intoNext > 0) blend = 1 - intoNext / span;
  }

  weights[current.viseme] = currentStrength * Math.max(0, Math.min(1, blend));
  if (next && blend < 1) {
    weights[next.viseme] = Math.max(weights[next.viseme], VISEME_STRENGTH[next.viseme] * (1 - blend));
  }

  if (CLOSURES.has(current.viseme)) {
    weights[current.viseme] = Math.max(weights[current.viseme], currentStrength);
  }

  let jaw = 0;
  for (const name of VISEMES) {
    if (VOWELS.has(name)) jaw = Math.max(jaw, weights[name] * 0.55);
  }
  weights.jawOpen = jaw;

  const dt = 1 / 60;
  const alpha = 1 - Math.exp(-SMOOTH * dt);
  const smoothed = emptyMorphWeights();
  for (const name of VISEMES) {
    smoothed[name] = previous[name] + (weights[name] - previous[name]) * alpha;
  }
  smoothed.jawOpen = previous.jawOpen + (weights.jawOpen - previous.jawOpen) * alpha;
  return smoothed;
}

export function captionAt(track: VisemeTrack, time: number) {
  for (const sentence of track.sentences) {
    if (time >= sentence.t && time <= sentence.end) return sentence.text;
  }
  if (time < 0) return "";
  return track.sentences[track.sentences.length - 1]?.text ?? "";
}
