"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { characterCopy } from "@/content/site";
import { useCharacterController } from "@/character/use-character-controller";
import { CharacterAssetPlayer } from "@/components/character/CharacterAssetPlayer";
import { useOptionalStageApi } from "@/components/stage/stage-context";
import { useStageStore } from "@/stage/store";
import { unlockAudio } from "@/voice/audio-engine";

export function CharacterExperience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const gazeX = useMotionValue(0);
  const gazeY = useMotionValue(0);
  const {
    clip: characterClip,
    reducedMotion,
    greet,
    greeting,
    setAssistantSignal,
  } = useCharacterController(stageRef, gazeX, gazeY);
  const springX = useSpring(gazeX, { stiffness: 160, damping: 18, mass: 0.4 });
  const tilt = useTransform(springX, [-1, 1], [-3.5, 3.5]);
  const presence = useStageStore((state) => state.presence);
  const api = useOptionalStageApi();

  const presenceRef = useRef(presence);
  useEffect(() => {
    if (presenceRef.current === presence) return;
    presenceRef.current = presence;
    setAssistantSignal(presence);
  }, [presence, setAssistantSignal]);

  const clip =
    presence === "listening"
      ? "listening"
      : presence === "thinking"
        ? "thinking"
        : presence === "speaking"
          ? "speaking"
          : characterClip;

  return (
    <div ref={stageRef} className="relative mx-auto aspect-[4/5] h-full w-full max-w-lg">
      <motion.div
        className="h-full"
        animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 5.8, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <motion.button
          type="button"
          onClick={async () => {
            greet();
            await unlockAudio();
            useStageStore.getState().dispatch({ type: "unlock-audio" });
            await api?.playLines(["a1-hello"]);
          }}
          aria-label={characterCopy.label}
          className="block h-full w-full cursor-pointer bg-transparent touch-pan-y focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum"
          style={{ rotate: reducedMotion ? 0 : tilt, scale: greeting ? 1.02 : 1 }}
        >
          <CharacterAssetPlayer clip={clip} reducedMotion={reducedMotion} />
        </motion.button>
      </motion.div>
    </div>
  );
}
