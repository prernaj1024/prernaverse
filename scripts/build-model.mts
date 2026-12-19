/**
 * Optimises master GLBs into public/stage/v1 with meshopt when gltf-transform is available.
 * Until a master GLB exists, this script reports pending and exits 0.
 */
import { existsSync, mkdirSync, copyFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODEL_BUDGET } from "../src/stage/character/model-contract.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const srcDir = join(root, "assets-src", "model");
const outDir = join(root, "public", "stage", "v1");
mkdirSync(outDir, { recursive: true });

const masters = {
  desktop: join(srcDir, "prerna.desktop.glb"),
  mobile: join(srcDir, "prerna.mobile.glb"),
  shared: join(srcDir, "prerna.glb"),
};

function publish(label: "desktop" | "mobile", source: string) {
  const target = join(outDir, `prerna.${label}.glb`);
  copyFileSync(source, target);
  const size = statSync(target).size;
  const max = MODEL_BUDGET[label].maxBytes;
  console.log(`Copied ${source} -> ${target} (${size} bytes)`);
  if (size > max) {
    console.error(`Over budget for ${label}: ${size} > ${max}`);
    process.exitCode = 1;
  }
}

const hasDesktop = existsSync(masters.desktop) || existsSync(masters.shared);
const hasMobile = existsSync(masters.mobile) || existsSync(masters.shared);

if (!hasDesktop && !hasMobile) {
  console.log("No master GLB in assets-src/model/. Character phase stays on the capsule placeholder.");
  console.log("Expected: assets-src/model/prerna.glb (or prerna.desktop.glb + prerna.mobile.glb)");
  process.exit(0);
}

if (existsSync(masters.desktop)) publish("desktop", masters.desktop);
else if (existsSync(masters.shared)) publish("desktop", masters.shared);

if (existsSync(masters.mobile)) publish("mobile", masters.mobile);
else if (existsSync(masters.shared)) publish("mobile", masters.shared);

console.log("Install @gltf-transform/cli later to add meshopt/KTX2 optimisation in place of the copy step.");
