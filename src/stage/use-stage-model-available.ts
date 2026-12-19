"use client";

import { useEffect, useState } from "react";
import { MODEL_PATHS } from "@/stage/character/model-contract";

let cached: boolean | null = null;
let pending: Promise<boolean> | null = null;

function probeStageModel() {
  if (cached !== null) return Promise.resolve(cached);
  if (!pending) {
    pending = Promise.all([
      fetch(MODEL_PATHS.desktop, { method: "HEAD" }),
      fetch(MODEL_PATHS.mobile, { method: "HEAD" }),
    ])
      .then(([desktop, mobile]) => {
        cached = desktop.ok || mobile.ok;
        return cached;
      })
      .catch(() => {
        cached = false;
        return false;
      });
  }
  return pending;
}

/** True when a stage GLB is present at the contracted public paths. */
export function useStageModelAvailable() {
  const [hasModel, setHasModel] = useState(cached ?? false);

  useEffect(() => {
    let cancelled = false;
    probeStageModel().then((ok) => {
      if (!cancelled) setHasModel(ok);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return hasModel;
}