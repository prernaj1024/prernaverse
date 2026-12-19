"use client";

import { useCallback, useEffect, useReducer, type RefObject } from "react";
import { useReducedMotion, type MotionValue } from "framer-motion";
import {
  CHARACTER_TIMING,
  activeClip,
  initialCharacterState,
  reduceCharacter,
} from "@/character/controller";
import type { AssistantSignal } from "@/character/types";

function clamp(value: number) {
  return Math.max(-1, Math.min(1, value));
}

export function useCharacterController(
  stageRef: RefObject<HTMLDivElement | null>,
  gazeX: MotionValue<number>,
  gazeY: MotionValue<number>,
) {
  const reduce = useReducedMotion();
  const reducedMotion = reduce === true;
  const [state, dispatch] = useReducer(reduceCharacter, initialCharacterState);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const onEnter = () => dispatch({ type: "pointer", inside: true });
    const onLeave = () => {
      dispatch({ type: "pointer", inside: false });
      gazeX.set(0);
      gazeY.set(0);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" && event.buttons === 0) return;
      const rect = node.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.5);
      const dy = (event.clientY - (rect.top + rect.height * 0.38)) / (rect.height * 0.5);
      gazeX.set(clamp(dx));
      gazeY.set(clamp(dy));
    };
    const onTouchEnd = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      gazeX.set(0);
      gazeY.set(0);
    };

    node.addEventListener("pointerenter", onEnter);
    node.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onTouchEnd);
    window.addEventListener("pointercancel", onTouchEnd);

    return () => {
      node.removeEventListener("pointerenter", onEnter);
      node.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onTouchEnd);
      window.removeEventListener("pointercancel", onTouchEnd);
    };
  }, [gazeX, gazeY, stageRef]);

  useEffect(() => {
    if (state.overlay === "none" || state.greeting) return;
    const ms = state.overlay === "blink" ? CHARACTER_TIMING.blinkMs : CHARACTER_TIMING.winkMs;
    const id = window.setTimeout(() => dispatch({ type: "overlay-end" }), ms);
    return () => window.clearTimeout(id);
  }, [state.greeting, state.overlay]);

  useEffect(() => {
    if (!state.greeting) return;
    const id = window.setTimeout(() => dispatch({ type: "greeting-end" }), CHARACTER_TIMING.greetingMs);
    return () => window.clearTimeout(id);
  }, [state.greeting]);

  useEffect(() => {
    if (reduce !== false) return;

    let cancelled = false;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (!cancelled) fn();
      }, ms);
      timers.add(id);
    };
    const scheduleBlink = () => {
      later(() => {
        dispatch({ type: "blink" });
        scheduleBlink();
      }, CHARACTER_TIMING.blinkGapMinMs + Math.random() * CHARACTER_TIMING.blinkGapSpanMs);
    };
    const scheduleWink = () => {
      later(() => {
        dispatch({ type: "wink" });
        scheduleWink();
      }, CHARACTER_TIMING.winkGapMinMs + Math.random() * CHARACTER_TIMING.winkGapSpanMs);
    };

    scheduleBlink();
    scheduleWink();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [reduce]);

  const greet = useCallback(() => {
    dispatch({ type: "greet" });
  }, []);

  const setAssistantSignal = useCallback((signal: AssistantSignal) => {
    dispatch({ type: "assistant", signal });
  }, []);

  return {
    clip: activeClip(state),
    pointerInside: state.pointerInside,
    greeting: state.greeting,
    overlay: state.overlay,
    reducedMotion,
    greet,
    setAssistantSignal,
  };
}
