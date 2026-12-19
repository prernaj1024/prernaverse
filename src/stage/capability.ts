export type CapabilityResult = {
  webgl2: boolean;
  saveData: boolean;
  reason: string | null;
};

export function detectStageCapability(): CapabilityResult {
  if (typeof window === "undefined") {
    return { webgl2: false, saveData: false, reason: "ssr" };
  }

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = Boolean(connection?.saveData);
  if (saveData) {
    return { webgl2: false, saveData: true, reason: "save-data" };
  }

  try {
    const canvas = document.createElement("canvas");
    // Probe only — do NOT call loseContext(). That event bubbles to window and
    // was incorrectly counted as real stage failures (especially under Strict Mode).
    const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    if (!gl) {
      return { webgl2: false, saveData: false, reason: "no-webgl2" };
    }
    return { webgl2: true, saveData: false, reason: null };
  } catch {
    return { webgl2: false, saveData: false, reason: "webgl-error" };
  }
}

export const STAGE_LOAD_TIMEOUT_MS = 45_000;
