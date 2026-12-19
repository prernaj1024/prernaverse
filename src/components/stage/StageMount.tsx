"use client";

import { useOptionalStageApi } from "@/components/stage/stage-context";
import { useStageStore } from "@/stage/store";
import { unlockAudio } from "@/voice/audio-engine";

/**
 * Hit target over the fixed 3D canvas. The cream 2D avatar frames are retired —
 * presentation always uses the black-blazer GLB humanoid.
 */
export function HeroCharacterSlot() {
  const mode = useStageStore((state) => state.mode);
  const loadProgress = useStageStore((state) => state.loadProgress);
  const api = useOptionalStageApi();
  const ready = mode === "ready3d";
  const loading = mode === "detecting" || mode === "loading";
  const percent = Math.max(0, Math.min(100, Math.round(loadProgress * 100)));

  return (
    <div className="relative mx-auto aspect-[4/5] h-full max-h-full w-full max-w-lg">
      {ready ? (
        <button
          type="button"
          className="absolute inset-0 z-10 cursor-pointer bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum"
          aria-label="Say hello to Prerna"
          onClick={async () => {
            await unlockAudio();
            useStageStore.getState().dispatch({ type: "unlock-audio" });
            useStageStore.getState().dispatch({ type: "set-audio", value: "on" });
            useStageStore.getState().dispatch({ type: "greet" });
            window.setTimeout(() => useStageStore.getState().dispatch({ type: "greeting-end" }), 1400);
            await api?.playLines(["a1-hello", "a1-role", "a1-invite"]);
          }}
        />
      ) : (
        <div className="grid h-full place-items-center px-6 text-center text-[0.8rem] text-muted">
          {loading
            ? `Loading presenter${percent > 0 ? `… ${percent}%` : "…"}`
            : "Presenter unavailable in this browser — Ask Prerna still works below."}
        </div>
      )}
    </div>
  );
}
