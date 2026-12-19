import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAvatarManifest } from "../src/character/assets.ts";
import {
  AVATAR_FPS,
  AVATAR_FRAME_TOTAL,
  AVATAR_HEIGHT,
  AVATAR_WIDTH,
  clipContractIssues,
  type AvatarIssue,
} from "../src/character/production.ts";
import { CHARACTER_CLIPS, type CharacterClip } from "../src/character/types.ts";
import { inspectWebp, webpInspectorSelfCheck } from "../src/character/webp.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const avatarRoot = join(root, "public", "avatar");
const manifestPath = join(avatarRoot, "manifest.json");
const referencePath = join(root, "reference", "character", "approved-character.png");

const issues: AvatarIssue[] = [];

function report(issue: AvatarIssue) {
  issues.push(issue);
}

function inspectReference() {
  const scope = "reference";
  if (!existsSync(referencePath)) {
    report({
      level: "error",
      scope,
      message: "The approved character reference is missing from reference/character/approved-character.png.",
    });
    return;
  }

  if (relative(avatarRoot, referencePath).startsWith("..") === false) {
    report({
      level: "error",
      scope,
      message: "The character reference must stay outside public/avatar. It is not an animation frame.",
    });
  }

  const bytes = new Uint8Array(readFileSync(referencePath));
  const png =
    bytes.length > 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]) === "IHDR";

  if (!png) {
    report({
      level: "error",
      scope,
      message: "reference/character/approved-character.png is not a PNG. Keep the approved reference intact.",
    });
    return;
  }

  const width = bytes[16] * 0x1000000 + bytes[17] * 0x10000 + bytes[18] * 0x100 + bytes[19];
  const height = bytes[20] * 0x1000000 + bytes[21] * 0x10000 + bytes[22] * 0x100 + bytes[23];
  console.log(`Reference stored at reference/character/approved-character.png (${width}×${height} PNG).`);
  console.log("This file is the identity reference. It is not installed as an animation frame.");
}

function listedFrames(clip: CharacterClip) {
  const folder = join(avatarRoot, clip);
  if (!existsSync(folder)) {
    report({
      level: "error",
      scope: clip,
      message: `Missing folder public/avatar/${clip}/.`,
    });
    return;
  }

  const extras = readdirSync(folder).filter((file) => file !== ".gitkeep");
  if (extras.length === 0) return;

  report({
    level: "error",
    scope: clip,
    message: `public/avatar/${clip}/ contains ${extras.join(", ")} but the manifest lists no frames. Do not leave unregistered artwork in a production folder.`,
  });
}

const STILL_IMAGE = /\.(jpe?g|jfif|png|webp)$/i;

function checkConnectedStill(clip: CharacterClip, file: string) {
  const folder = resolve(avatarRoot, clip);
  const path = resolve(folder, file);
  if (relative(folder, path).startsWith("..") || relative(folder, path) === "") {
    report({
      level: "error",
      scope: clip,
      message: `${file} is not a file inside public/avatar/${clip}/.`,
    });
    return;
  }

  if (!STILL_IMAGE.test(file)) {
    report({
      level: "error",
      scope: clip,
      message: `${clip}/${file} is not a still image. Use .jpg, .jpeg, .jfif, .png, or .webp.`,
    });
    return;
  }

  if (!existsSync(path)) {
    report({
      level: "error",
      scope: clip,
      message: `${file} is listed for ${clip} but the file does not exist.`,
    });
    return;
  }

  const extras = readdirSync(folder).filter((entry) => entry !== ".gitkeep" && entry !== file);
  if (extras.length > 0) {
    report({
      level: "error",
      scope: clip,
      message: `public/avatar/${clip}/ has extra files (${extras.join(", ")}) besides the connected still.`,
    });
  }

  console.log(`Connected still: public/avatar/${clip}/${file}`);
}

function checkFrameFile(clip: CharacterClip, file: string) {
  const folder = resolve(avatarRoot, clip);
  const path = resolve(folder, file);
  if (relative(folder, path).startsWith("..") || relative(folder, path) === "") {
    report({
      level: "error",
      scope: clip,
      message: `${file} is not a file inside public/avatar/${clip}/.`,
    });
    return;
  }

  if (!existsSync(path)) {
    report({
      level: "error",
      scope: clip,
      message: `${file} is listed for ${clip} but the file does not exist.`,
    });
    return;
  }

  const info = inspectWebp(new Uint8Array(readFileSync(path)));
  if (!info.ok || info.width === undefined || info.height === undefined) {
    report({
      level: "error",
      scope: clip,
      message: `${clip}/${file}: ${info.message}`,
    });
    return;
  }

  if (info.animation) {
    report({
      level: "error",
      scope: clip,
      message: `${clip}/${file} is an animated WebP. Each production frame must be one still image.`,
    });
  }

  if (info.width !== AVATAR_WIDTH || info.height !== AVATAR_HEIGHT) {
    report({
      level: "error",
      scope: clip,
      message: `${clip}/${file} is ${info.width}×${info.height}. Every frame must be ${AVATAR_WIDTH}×${AVATAR_HEIGHT}.`,
    });
  }

  if (info.alpha !== true) {
    report({
      level: "error",
      scope: clip,
      message: `${clip}/${file} does not declare an alpha channel. Production frames need a transparent background.`,
    });
  }

  if (info.icc) {
    report({
      level: "error",
      scope: clip,
      message: `${clip}/${file} embeds an ICC profile. Export sRGB with no profile so the browser uses the WebP sRGB default.`,
    });
  }
}

function validateManifest() {
  if (!existsSync(manifestPath)) {
    report({
      level: "error",
      scope: "manifest",
      message: "public/avatar/manifest.json is missing.",
    });
    return;
  }

  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    report({
      level: "error",
      scope: "manifest",
      message: "public/avatar/manifest.json is not valid JSON.",
    });
    return;
  }

  const manifest = parseAvatarManifest(raw);
  if (!manifest) {
    report({
      level: "error",
      scope: "manifest",
      message: 'The manifest must use format "webp-sequence". Anything else keeps the illustration for every state.',
    });
    return;
  }

  if (manifest.fps !== AVATAR_FPS) {
    report({
      level: "error",
      scope: "manifest",
      message: `Playback must stay ${AVATAR_FPS} fps. The manifest says ${manifest.fps}. The controller shows blink for 140ms, wink for 230ms, and greeting for 1400ms at that rate.`,
    });
  }

  if (raw && typeof raw === "object" && "states" in raw && raw.states && typeof raw.states === "object") {
    for (const key of Object.keys(raw.states)) {
      if (!CHARACTER_CLIPS.includes(key as CharacterClip)) {
        report({
          level: "error",
          scope: "manifest",
          message: `Unknown state "${key}". The player only knows ${CHARACTER_CLIPS.join(", ")}.`,
        });
      }
    }
  }

  for (const clip of CHARACTER_CLIPS) {
    const entry = manifest.states[clip];
    if (entry.frames.length === 1) {
      checkConnectedStill(clip, entry.frames[0]);
      continue;
    }
    const contractIssues = clipContractIssues(clip, entry.frames, entry.loop);
    contractIssues.forEach(report);
    if (entry.frames.length === 0) {
      listedFrames(clip);
      continue;
    }
    entry.frames.forEach((file) => checkFrameFile(clip, file));
  }
}

const inspectorError = webpInspectorSelfCheck();
if (inspectorError) {
  report({ level: "error", scope: "inspector", message: inspectorError });
}

console.log("PRERNA.OS avatar validation");
console.log(`Contract: ${AVATAR_FRAME_TOTAL} still WebP frames, ${AVATAR_WIDTH}×${AVATAR_HEIGHT}, ${AVATAR_FPS} fps.`);
inspectReference();
validateManifest();

const errors = issues.filter((issue) => issue.level === "error");
const pending = issues.filter((issue) => issue.level === "pending");

if (pending.length) {
  console.log("");
  console.log("Artwork still to supply:");
  pending.forEach((issue) => console.log(`- ${issue.message}`));
}

if (errors.length) {
  console.log("");
  console.log("Invalid artwork:");
  errors.forEach((issue) => console.log(`- ${issue.scope}: ${issue.message}`));
  console.log("");
  console.log("Invalid frames are not shown. No placeholder frames were created.");
  process.exitCode = 1;
} else {
  console.log("");
  console.log(
    pending.length
      ? "No invalid frames. Empty states stay blank until artwork is added."
      : "Connected stills are in use. A state that lists more than one frame still has to match the WebP sequence contract.",
  );
}
