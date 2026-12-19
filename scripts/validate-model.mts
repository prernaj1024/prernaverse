import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BODY_CLIPS,
  FACE_MORPHS,
  MODEL_BUDGET,
  MODEL_PATHS,
  type ModelIssue,
} from "../src/stage/character/model-contract.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const stageRoot = join(root, "public", "stage", "v1");
const issues: ModelIssue[] = [];

function report(issue: ModelIssue) {
  issues.push(issue);
}

function checkFile(label: "desktop" | "mobile", publicPath: string) {
  const file = join(root, "public", publicPath.replace(/^\//, ""));
  if (!existsSync(file)) {
    report({
      level: "pending",
      scope: label,
      message: `${publicPath} is missing. Drop a rigged GLB at public/stage/v1/prerna.${label}.glb (or run build:model).`,
    });
    return;
  }

  const size = statSync(file).size;
  const budget = MODEL_BUDGET[label].maxBytes;
  if (size > budget) {
    report({
      level: "error",
      scope: label,
      message: `${publicPath} is ${size} bytes. Max is ${budget}.`,
    });
  }

  const bytes = readFileSync(file);
  if (bytes.length < 12 || String.fromCharCode(...bytes.subarray(0, 4)) !== "glTF") {
    report({
      level: "error",
      scope: label,
      message: `${publicPath} is not a glTF binary (missing glTF magic).`,
    });
    return;
  }

  console.log(`Found ${publicPath} (${size} bytes). Full morph/clip checks need the glTF JSON chunk via build:model.`);
}

console.log("PRERNA.OS model validation");
console.log(`Required morphs: ${FACE_MORPHS.join(", ")}`);
console.log(`Required clips: ${BODY_CLIPS.join(", ")}`);

if (!existsSync(stageRoot)) {
  report({
    level: "pending",
    scope: "stage",
    message: "public/stage/v1/ does not exist yet.",
  });
} else {
  const extras = readdirSync(stageRoot).filter(
    (file) => !file.startsWith("prerna.") && file !== ".gitkeep",
  );
  if (extras.length) {
    report({
      level: "error",
      scope: "stage",
      message: `Unexpected files in public/stage/v1/: ${extras.join(", ")}`,
    });
  }
}

checkFile("desktop", MODEL_PATHS.desktop);
checkFile("mobile", MODEL_PATHS.mobile);

const errors = issues.filter((issue) => issue.level === "error");
const pending = issues.filter((issue) => issue.level === "pending");

if (pending.length) {
  console.log("");
  console.log("Pending:");
  pending.forEach((issue) => console.log(`- ${issue.scope}: ${issue.message}`));
}

if (errors.length) {
  console.log("");
  console.log("Invalid:");
  errors.forEach((issue) => console.log(`- ${issue.scope}: ${issue.message}`));
  process.exitCode = 1;
} else if (!pending.length) {
  console.log("");
  console.log("Model files present. Run build:model for full morph/clip validation.");
} else {
  console.log("");
  console.log("No invalid model files. Supply the GLB to unblock the character phase.");
}
