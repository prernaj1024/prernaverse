"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { StageHud } from "@/components/navigation/SiteNav";
import { StageApiProvider } from "@/components/stage/stage-context";
import { storyBeats } from "@/content/story";
import { cn } from "@/lib/cn";
import { detectStageCapability, STAGE_LOAD_TIMEOUT_MS } from "@/stage/capability";
import { useSpeechPlayer } from "@/stage/useSpeechPlayer";
import { useStationScroll } from "@/stage/useStationScroll";
import { useStageStore } from "@/stage/store";
import { unlockAudio, handleAudioVisibility } from "@/voice/audio-engine";

const StageCanvas = dynamic(() => import("@/stage/StageCanvas").then((mod) => mod.StageCanvas), {
  ssr: false,
  loading: () => null,
});

export function StageRoot({ children }: { children: ReactNode }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mode = useStageStore((state) => state.mode);
  const presence = useStageStore((state) => state.presence);
  const tour = useStageStore((state) => state.tour);
  const dispatch = useStageStore((state) => state.dispatch);
  const speech = useSpeechPlayer();
  const stopSpeech = speech.stop;
  useStationScroll();

  useEffect(() => {
    dispatch({ type: "set-reduced-motion", value: reduce === true });
  }, [dispatch, reduce]);

  useEffect(() => {
    const capability = detectStageCapability();
    if (!capability.webgl2 || capability.saveData) {
      dispatch({ type: "capability", ok: false });
      return;
    }
    // Start the 3D path immediately. Character load confirms the GLB; HEAD probes
    // were slow/noisy and delayed the canvas mount.
    dispatch({ type: "capability", ok: true });
  }, [dispatch]);

  useEffect(() => {
    if (mode !== "loading") return;
    const id = window.setTimeout(() => {
      if (useStageStore.getState().mode === "loading") dispatch({ type: "fallback2d" });
    }, STAGE_LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, [dispatch, mode]);

  useEffect(() => {
    const onVisibility = () => {
      // Hide or show: never keep / restart a previous clip (browsers auto-resume media).
      handleAudioVisibility();
      if (!document.hidden) return;
      stopSpeech();
      dispatch({ type: "interrupt" });
      if (useStageStore.getState().tour === "playing") dispatch({ type: "tour-pause" });
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [dispatch, stopSpeech]);

  useEffect(() => {
    const pauseTour = () => {
      if (useStageStore.getState().tour === "playing") dispatch({ type: "tour-pause" });
    };
    window.addEventListener("wheel", pauseTour, { passive: true });
    window.addEventListener("touchstart", pauseTour, { passive: true });
    return () => {
      window.removeEventListener("wheel", pauseTour);
      window.removeEventListener("touchstart", pauseTour);
    };
  }, [dispatch]);

  const overlay = useStageStore((state) => state.overlay);
  const greeting = useStageStore((state) => state.greeting);

  useEffect(() => {
    if (overlay === "none" || greeting) return;
    const ms = overlay === "blink" ? 140 : 230;
    const id = window.setTimeout(() => dispatch({ type: "overlay-end" }), ms);
    return () => window.clearTimeout(id);
  }, [dispatch, greeting, overlay]);

  useEffect(() => {
    if (!greeting) return;
    const id = window.setTimeout(() => dispatch({ type: "greeting-end" }), 1400);
    return () => window.clearTimeout(id);
  }, [dispatch, greeting]);

  async function onHello() {
    await unlockAudio();
    dispatch({ type: "unlock-audio" });
    dispatch({ type: "set-audio", value: "on" });
    dispatch({ type: "greet" });
    window.setTimeout(() => dispatch({ type: "greeting-end" }), 1400);
    await speech.playLines(["a1-hello", "a1-role", "a1-invite"]);
  }

  async function onStory() {
    if (reduce) return;
    await unlockAudio();
    dispatch({ type: "tour-start" });
    for (let index = 0; index < storyBeats.length; index++) {
      if (useStageStore.getState().tour !== "playing") break;
      dispatch({ type: "tour-beat", index });
      await speech.playLines([storyBeats[index].lineId]);
    }
    dispatch({ type: "tour-end" });
  }

  const workMode = useStageStore((state) => state.workMode);
  // Unmount the home StageCanvas while presenting. Keeping it at opacity-0 beside
  // PresenterCanvas left a blank/lost WebGL context when returning to gallery —
  // humanoid only came back after a full refresh.
  const show3d = mode === "ready3d" || mode === "loading";
  const presenting = workMode === "present";
  const showHomeStage = show3d && !presenting;
  const [heroStageVisible, setHeroStageVisible] = useState(true);

  useEffect(() => {
    const hero = document.getElementById("presence");
    if (!hero) return;

    const update = () => {
      // Fade the home canvas once the hero has mostly left, so she does not
      // remain behind later sections.
      setHeroStageVisible(hero.getBoundingClientRect().bottom > window.innerHeight * 0.38);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [presenting]);

  return (
    <StageApiProvider api={speech}>
      <div className="relative min-h-[100svh]">
        <div
          ref={shellRef}
          className={cn(
            "pointer-events-none fixed inset-0 z-0 touch-none transition-opacity duration-500 ease-out",
            showHomeStage && heroStageVisible ? "opacity-100" : "opacity-0",
          )}
          style={
            heroStageVisible
              ? { clipPath: "inset(0 0 30% 0)" }
              : undefined
          }
          aria-hidden
        >
          {showHomeStage ? (
            <StageCanvas
              // Remount after present so WebGL context is fresh (blank hero after return).
              key="home-stage"
              track={speech.track}
              getTime={speech.getTime}
              speaking={presence === "speaking"}
            />
          ) : null}
        </div>
        <StageHud onHello={onHello} onStory={onStory} storyPlaying={tour === "playing"} />
        {children}
      </div>
    </StageApiProvider>
  );
}
