/**
 * Offline voice build: expects MFA TextGrids + WAVs in assets-src/voice.
 * Without MFA installed, writes silent placeholder tracks for development
 * when --placeholders is passed.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { dialogueLines } from "../src/content/dialogue.ts";
import type { VisemeName } from "../src/stage/character/model-contract.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const srcRoot = join(root, "assets-src", "voice");
const outRoot = join(root, "public", "voice", "v1");
const placeholders = process.argv.includes("--placeholders");

const PHONEME_TO_VISEME: Record<string, VisemeName> = {
  P: "viseme_PP",
  B: "viseme_PP",
  M: "viseme_PP",
  F: "viseme_FF",
  V: "viseme_FF",
  TH: "viseme_TH",
  DH: "viseme_TH",
  T: "viseme_DD",
  D: "viseme_DD",
  K: "viseme_kk",
  G: "viseme_kk",
  NG: "viseme_kk",
  CH: "viseme_CH",
  JH: "viseme_CH",
  SH: "viseme_CH",
  ZH: "viseme_CH",
  S: "viseme_SS",
  Z: "viseme_SS",
  N: "viseme_nn",
  L: "viseme_nn",
  R: "viseme_RR",
  ER: "viseme_RR",
  AA: "viseme_aa",
  AE: "viseme_aa",
  AH: "viseme_aa",
  EH: "viseme_E",
  EY: "viseme_E",
  IH: "viseme_I",
  IY: "viseme_I",
  Y: "viseme_I",
  AO: "viseme_O",
  OW: "viseme_O",
  UW: "viseme_U",
  UH: "viseme_U",
  W: "viseme_U",
  SIL: "viseme_sil",
  SP: "viseme_sil",
};

mkdirSync(outRoot, { recursive: true });

function stripStress(phone: string) {
  return phone.replace(/[0-9]/g, "").toUpperCase();
}

function mapPhone(phone: string): VisemeName[] {
  const base = stripStress(phone);
  if (base === "AY") return ["viseme_aa", "viseme_I"];
  if (base === "AW") return ["viseme_aa", "viseme_U"];
  if (base === "OY") return ["viseme_O", "viseme_I"];
  if (base === "HH") return [];
  return [PHONEME_TO_VISEME[base] ?? "viseme_sil"];
}

function parseTextGrid(content: string) {
  const phones: { t: number; end: number; phone: string }[] = [];
  const intervals = [
    ...content.matchAll(
      /intervals \[(\d+)\]:\s*xmin = ([0-9.]+)\s*xmax = ([0-9.]+)\s*text = "([^"]*)"/g,
    ),
  ];
  for (const match of intervals) {
    const phone = match[4].trim();
    if (!phone) continue;
    phones.push({ t: Number(match[2]), end: Number(match[3]), phone });
  }
  return phones;
}

function sentencesFromCaption(caption: string, duration: number) {
  const parts = caption.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (!parts.length) return [{ t: 0, end: duration, text: caption }];
  const slice = duration / parts.length;
  return parts.map((text, index) => ({
    t: index * slice,
    end: (index + 1) * slice,
    text,
  }));
}

function writePlaceholder(id: string, caption: string, spoken: string) {
  const duration = Math.max(2.2, spoken.split(/\s+/).length * 0.38);
  const words = spoken.split(/\s+/);
  const step = duration / Math.max(1, words.length);
  const cycle: VisemeName[] = ["viseme_aa", "viseme_E", "viseme_I", "viseme_O", "viseme_U", "viseme_PP"];
  const visemes = words.map((_, index) => ({
    t: index * step,
    viseme: cycle[index % cycle.length],
  }));
  visemes.push({ t: duration - 0.05, viseme: "viseme_sil" });
  const track = {
    id,
    duration,
    visemes,
    sentences: sentencesFromCaption(caption, duration),
  };
  writeFileSync(join(outRoot, `${id}.json`), JSON.stringify(track, null, 2));
  console.log(`placeholder visemes: ${id}`);
}

let missing = 0;

for (const line of dialogueLines) {
  const wav = join(srcRoot, `${line.id}.wav`);
  const grid = join(srcRoot, `${line.id}.TextGrid`);
  const outJson = join(outRoot, `${line.id}.json`);
  const outAudio = join(outRoot, `${line.id}.m4a`);

  if (!existsSync(wav)) {
    if (placeholders) {
      writePlaceholder(line.id, line.caption, line.spoken);
      missing += 1;
      continue;
    }
    console.error(`Missing ${wav}`);
    process.exitCode = 1;
    continue;
  }

  if (!existsSync(grid)) {
    if (placeholders) {
      writePlaceholder(line.id, line.caption, line.spoken);
      missing += 1;
    } else {
      console.error(`Missing TextGrid for ${line.id}. Run MFA align first.`);
      process.exitCode = 1;
    }
    continue;
  }

  const phones = parseTextGrid(readFileSync(grid, "utf8"));
  const visemes: { t: number; viseme: VisemeName }[] = [{ t: 0, viseme: "viseme_sil" }];
  for (const phone of phones) {
    const mapped = mapPhone(phone.phone);
    if (!mapped.length) continue;
    const span = Math.max(0.02, phone.end - phone.t);
    mapped.forEach((viseme, index) => {
      visemes.push({ t: phone.t + (span * index) / mapped.length, viseme });
    });
  }
  const duration = phones.length ? phones[phones.length - 1].end : 1;
  visemes.push({ t: duration, viseme: "viseme_sil" });

  const track = {
    id: line.id,
    duration,
    visemes,
    sentences: sentencesFromCaption(line.caption, duration),
  };
  writeFileSync(outJson, JSON.stringify(track, null, 2));

  const ffmpeg = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      wav,
      "-af",
      "loudnorm=I=-16:TP=-1.5:LRA=11,silenceremove=start_periods=1:start_silence=0.15:start_threshold=-50dB:stop_periods=1:stop_silence=0.15:stop_threshold=-50dB",
      "-ac",
      "1",
      "-c:a",
      "aac",
      "-b:a",
      "64k",
      outAudio,
    ],
    { encoding: "utf8" },
  );
  if (ffmpeg.status !== 0) {
    console.error(`ffmpeg failed for ${line.id}`);
    console.error(ffmpeg.stderr);
    process.exitCode = 1;
  } else {
    console.log(`built ${line.id}`);
  }
}

if (placeholders && missing) {
  console.log(`Wrote ${missing} placeholder viseme tracks. Replace with MFA output before shipping.`);
}

if (!readdirSync(outRoot).length) {
  console.error("No voice outputs written.");
  process.exitCode = 1;
}
