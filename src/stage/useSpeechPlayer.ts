"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  dialogueById,
  voiceAudioCandidates,
  voiceVisemeUrl,
  type DialogueLineId,
} from "@/content/dialogue";
import type { BodyClipName } from "@/stage/character/model-contract";
import type { FaceExpressionName } from "@/stage/character/performance";
import { STAGE_TIMING } from "@/stage/machine";
import { getStageState, useStageStore } from "@/stage/store";
import { scrollToStation } from "@/stage/useStationScroll";
import { approxVisemesFromText } from "@/voice/approx-visemes";
import {
  VoiceSupersededError,
  pauseVoice,
  playVoice,
  playVoiceBlob,
  resumeVoice,
  setVoiceMuted,
  stopVoice,
  unlockAudio,
} from "@/voice/audio-engine";
import type { VisemeTrack } from "@/voice/types";

export type PlayLinesOptions = {
  move?: BodyClipName;
  expression?: FaceExpressionName;
};

export type PlayLiveOptions = PlayLinesOptions & {
  text: string;
  audio: Blob;
};

function sleep(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

/** Wait while Pause is on, without advancing the presentation. */
async function waitWhilePaused(playing: { current: boolean }) {
  while (playing.current && getStageState().paused) {
    await sleep(80);
  }
}

export function useSpeechPlayer() {
  const dispatch = useStageStore((state) => state.dispatch);
  const audioMode = useStageStore((state) => state.audio);
  const paused = useStageStore((state) => state.paused);
  const [track, setTrack] = useState<VisemeTrack | null>(null);
  const getTimeRef = useRef<() => number>(() => 0);
  const queueRef = useRef<DialogueLineId[]>([]);
  const playingRef = useRef(false);
  const revokeRef = useRef<(() => void) | null>(null);
  /** Bumped by every new request and by stop; older requests bail out instead of talking over it. */
  const sessionRef = useRef(0);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    stopVoice(80);
    revokeRef.current?.();
    revokeRef.current = null;
    playingRef.current = false;
    queueRef.current = [];
    setTrack(null);
    dispatch({ type: "speak-end" });
  }, [dispatch]);

  // Keep the HTML audio element in sync with the HUD chips.
  useEffect(() => {
    setVoiceMuted(audioMode === "off");
  }, [audioMode]);

  useEffect(() => {
    if (paused) {
      pauseVoice();
      return;
    }
    void resumeVoice();
  }, [paused]);

  const waitUntilDone = useCallback((getTime: () => number, duration: number) => {
    return new Promise<void>((resolve) => {
      const tick = () => {
        if (!playingRef.current) {
          resolve();
          return;
        }
        if (getStageState().paused) {
          requestAnimationFrame(tick);
          return;
        }
        if (getTime() >= duration - 0.02) {
          resolve();
          return;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, []);

  const playLine = useCallback(
    async (lineId: DialogueLineId, session: number, options?: PlayLinesOptions) => {
      const stale = () => session !== sessionRef.current;
      await waitWhilePaused(playingRef);
      if (stale() || queueRef.current[0] !== lineId) return;

      const line = dialogueById[lineId];
      const presenting = getStageState().workMode === "present";
      // Prefer the line's own gesture (Point per slide) over a queue-wide override.
      const gesture = line.gesture ?? options?.move ?? null;
      const expression =
        options?.expression ?? (gesture === "Point" ? "Confident" : null);

      if (line.station) {
        // During present mode, only advance the slide — don't fight the user's scroll.
        if (!presenting) scrollToStation(line.station);
        dispatch({
          type: "station",
          station: line.station,
          next: null,
          progress: 0,
        });
      }

      dispatch({
        type: "speak",
        lineId,
        caption: line.caption,
        gesture,
        expression,
      });

      let viseme: VisemeTrack | null = null;
      try {
        const response = await fetch(voiceVisemeUrl(lineId));
        if (response.ok) viseme = (await response.json()) as VisemeTrack;
      } catch {
        viseme = null;
      }
      if (stale()) return;

      const muted = getStageState().audio === "off";
      try {
        let handle: Awaited<ReturnType<typeof playVoice>> | null = null;
        let lastError: unknown = null;
        for (const url of voiceAudioCandidates(lineId)) {
          try {
            handle = await playVoice(url, muted);
            break;
          } catch (error) {
            if (error instanceof VoiceSupersededError) return;
            lastError = error;
          }
        }
        if (!handle) throw lastError ?? new Error(`Voice missing: ${lineId}`);
        if (stale()) {
          handle.release();
          return;
        }

        // Respect Pause if it was pressed while the clip was starting.
        if (getStageState().paused) pauseVoice();

        setTrack(viseme);
        getTimeRef.current = () => handle.getTime();
        playingRef.current = true;
        await waitUntilDone(() => handle.getTime(), handle.duration);
        handle.release();
      } catch {
        if (stale()) return;
        // No audio asset yet: hold caption for an estimated duration.
        setTrack(viseme);
        let held = 0;
        const duration =
          viseme?.duration ?? Math.max(2, line.spoken.split(/\s+/).length * 0.38);
        getTimeRef.current = () => held;
        playingRef.current = true;
        while (playingRef.current && !stale() && held < duration) {
          if (getStageState().paused) {
            await sleep(80);
            continue;
          }
          await sleep(50);
          held = Math.min(duration, held + 0.05);
        }
      }
      if (stale()) return;

      if (queueRef.current[0] === lineId) queueRef.current.shift();
      if (!queueRef.current.length) {
        playingRef.current = false;
        setTrack(null);
        dispatch({ type: "speak-end" });
      }
    },
    [dispatch, waitUntilDone],
  );

  const playLines = useCallback(
    async (lineIds: readonly DialogueLineId[], options?: PlayLinesOptions) => {
      const session = ++sessionRef.current;
      const stale = () => session !== sessionRef.current;
      // Cut the previous answer right away so repeated clicks never overlap.
      stopVoice(60);
      queueRef.current = [];
      await unlockAudio();
      if (stale()) return;
      dispatch({ type: "unlock-audio" });
      // Do not force Audio on — the chip stays user-controlled mid-talk.
      if (getStageState().audio === "locked") {
        dispatch({ type: "set-audio", value: "on" });
      }
      dispatch({ type: "think" });
      await new Promise((resolve) => window.setTimeout(resolve, STAGE_TIMING.thinkMinMs));
      if (stale()) return;
      queueRef.current = [...lineIds];
      playingRef.current = true;
      for (let index = 0; index < lineIds.length; index += 1) {
        const id = lineIds[index];
        if (stale() || queueRef.current[0] !== id) break;
        await waitWhilePaused(playingRef);
        if (stale() || queueRef.current[0] !== id) break;
        await playLine(id, session, options);
        // Brief beat between presentation slides so Point + projection can settle.
        if (
          !stale() &&
          playingRef.current &&
          index < lineIds.length - 1 &&
          getStageState().workMode === "present"
        ) {
          const beatUntil = performance.now() + 280;
          while (playingRef.current && performance.now() < beatUntil) {
            if (getStageState().paused) {
              await sleep(80);
              continue;
            }
            await sleep(40);
          }
        }
      }
    },
    [dispatch, playLine],
  );

  const playLive = useCallback(
    async (options: PlayLiveOptions) => {
      const session = ++sessionRef.current;
      const stale = () => session !== sessionRef.current;
      stopVoice(60);
      queueRef.current = [];
      await unlockAudio();
      if (stale()) return;
      dispatch({ type: "unlock-audio" });
      if (getStageState().audio === "locked") {
        dispatch({ type: "set-audio", value: "on" });
      }
      dispatch({ type: "think" });
      await new Promise((resolve) => window.setTimeout(resolve, STAGE_TIMING.thinkMinMs));
      if (stale()) return;

      queueRef.current = [];
      revokeRef.current?.();
      revokeRef.current = null;

      dispatch({
        type: "speak",
        lineId: "live",
        caption: options.text,
        gesture: options.move ?? "Talk",
        expression: options.expression ?? "Smile",
      });

      const muted = getStageState().audio === "off";
      try {
        const handle = await playVoiceBlob(options.audio, muted);
        if (stale()) {
          handle.release();
          handle.revoke();
          return;
        }
        revokeRef.current = () => handle.revoke();
        if (getStageState().paused) pauseVoice();
        const viseme = approxVisemesFromText("live", options.text, handle.duration);
        setTrack(viseme);
        getTimeRef.current = () => handle.getTime();
        playingRef.current = true;
        await waitUntilDone(() => handle.getTime(), handle.duration);
        handle.release();
        handle.revoke();
        revokeRef.current = null;
      } catch (error) {
        if (error instanceof VoiceSupersededError || stale()) return;
        const start = performance.now();
        const duration = Math.max(2, options.text.split(/\s+/).length * 0.38);
        setTrack(approxVisemesFromText("live", options.text, duration));
        getTimeRef.current = () => (performance.now() - start) / 1000;
        playingRef.current = true;
        await new Promise((resolve) => window.setTimeout(resolve, duration * 1000));
      }
      if (stale()) return;

      playingRef.current = false;
      setTrack(null);
      dispatch({ type: "speak-end" });
    },
    [dispatch, waitUntilDone],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stop();
        dispatch({ type: "interrupt" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch, stop]);

  return {
    track,
    getTime: () => getTimeRef.current(),
    speaking: audioMode !== "locked" && useStageStore.getState().presence === "speaking",
    playLines,
    playLive,
    stop,
  };
}
