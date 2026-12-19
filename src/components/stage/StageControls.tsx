"use client";

import { pauseVoice, resumeVoice, setVoiceMuted, unlockAudio } from "@/voice/audio-engine";
import { useStageStore } from "@/stage/store";

export function SoundToggle() {
  const audio = useStageStore((state) => state.audio);
  const dispatch = useStageStore((state) => state.dispatch);

  return (
    <button
      type="button"
      className="ui-chip px-3.5 py-2 text-[0.8rem] font-medium text-muted"
      onClick={async () => {
        await unlockAudio();
        if (audio === "locked") {
          dispatch({ type: "unlock-audio" });
          setVoiceMuted(false);
          return;
        }
        const next = audio === "on" ? "off" : "on";
        dispatch({ type: "set-audio", value: next });
        setVoiceMuted(next === "off");
      }}
    >
      Audio {audio === "on" ? "on" : "off"}
    </button>
  );
}

export function PauseStageButton() {
  const paused = useStageStore((state) => state.paused);
  const dispatch = useStageStore((state) => state.dispatch);
  return (
    <button
      type="button"
      className="ui-chip px-3.5 py-2 text-[0.8rem] font-medium text-muted"
      onClick={() => {
        const next = !paused;
        dispatch({ type: "pause", value: next });
        if (next) pauseVoice();
        else void resumeVoice();
      }}
    >
      {paused ? "Resume" : "Pause"}
    </button>
  );
}
