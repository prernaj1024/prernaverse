import type { DialogueLineId } from "@/content/dialogue";
import type { StationId } from "@/stage/stations";
import type { BodyClipName } from "@/stage/character/model-contract";
import {
  MOVE_EXPRESSION,
  type FaceExpressionName,
} from "@/stage/character/performance";

export type StageMode = "detecting" | "loading" | "ready3d" | "fallback2d";
export type AudioMode = "locked" | "on" | "off";
export type Presence = "idle" | "listening" | "thinking" | "speaking";
export type Overlay = "none" | "blink" | "wink";
export type TourMode = "off" | "playing" | "paused";
export type WorkMode = "gallery" | "present";
/** Recorded dialogue line, or a one-off live TTS utterance. */
export type SpeakingLineId = DialogueLineId | "live";

export type StageState = {
  mode: StageMode;
  audio: AudioMode;
  presence: Presence;
  overlay: Overlay;
  greeting: boolean;
  gesture: BodyClipName | null;
  expression: FaceExpressionName;
  speakingLineId: SpeakingLineId | null;
  caption: string;
  chips: readonly string[];
  station: StationId;
  nextStation: StationId | null;
  stationProgress: number;
  tour: TourMode;
  tourBeat: number;
  paused: boolean;
  reducedMotion: boolean;
  pointerInside: boolean;
  loadProgress: number;
  workMode: WorkMode;
  selectedProjectId: string | null;
};

export type StageEvent =
  | { type: "capability"; ok: boolean }
  | { type: "load-progress"; value: number }
  | { type: "ready3d" }
  | { type: "fallback2d" }
  | { type: "set-reduced-motion"; value: boolean }
  | { type: "pointer"; inside: boolean }
  | { type: "unlock-audio" }
  | { type: "set-audio"; value: "on" | "off" }
  | { type: "pause"; value: boolean }
  | { type: "station"; station: StationId; next: StationId | null; progress: number }
  | { type: "listen" }
  | { type: "idle" }
  | { type: "think" }
  | {
      type: "speak";
      lineId: SpeakingLineId;
      caption: string;
      gesture?: BodyClipName | null;
      expression?: FaceExpressionName | null;
    }
  | { type: "speak-end" }
  | { type: "set-chips"; chips: readonly string[] }
  | { type: "set-expression"; expression: FaceExpressionName }
  | { type: "play-move"; move: BodyClipName; expression?: FaceExpressionName | null }
  | { type: "greet" }
  | { type: "blink" }
  | { type: "wink" }
  | { type: "overlay-end" }
  | { type: "greeting-end" }
  | { type: "gesture-end" }
  | { type: "tour-start" }
  | { type: "tour-pause" }
  | { type: "tour-resume" }
  | { type: "tour-beat"; index: number }
  | { type: "tour-end" }
  | { type: "interrupt" }
  | { type: "work-gallery" }
  | { type: "work-present"; projectId: string };

export const initialStageState: StageState = {
  mode: "detecting",
  audio: "locked",
  presence: "idle",
  overlay: "none",
  greeting: false,
  gesture: null,
  expression: "Neutral",
  speakingLineId: null,
  caption: "",
  chips: ["Who are you?", "What do you do?", "Show me projects"],
  station: "presence",
  nextStation: null,
  stationProgress: 0,
  tour: "off",
  tourBeat: 0,
  paused: false,
  reducedMotion: false,
  pointerInside: false,
  loadProgress: 0,
  workMode: "gallery",
  selectedProjectId: null,
};

function canBlink(state: StageState) {
  return state.overlay === "none";
}

function canWinkOrGreet(state: StageState) {
  return (
    state.overlay === "none" &&
    !state.greeting &&
    state.presence !== "thinking" &&
    state.presence !== "speaking"
  );
}

export function reduceStage(state: StageState, event: StageEvent): StageState {
  switch (event.type) {
    case "capability":
      return { ...state, mode: event.ok ? "loading" : "fallback2d" };
    case "load-progress":
      return { ...state, loadProgress: event.value };
    case "ready3d":
      return { ...state, mode: "ready3d", loadProgress: 1 };
    case "fallback2d":
      // Allow a later capability/ready3d cycle to recover the humanoid.
      return { ...state, mode: "fallback2d", loadProgress: 0 };
    case "set-reduced-motion":
      return { ...state, reducedMotion: event.value };
    case "pointer":
      return { ...state, pointerInside: event.inside };
    case "unlock-audio":
      return { ...state, audio: state.audio === "locked" ? "on" : state.audio };
    case "set-audio":
      return { ...state, audio: event.value };
    case "pause":
      return {
        ...state,
        paused: event.value,
        tour: event.value && state.tour === "playing" ? "paused" : state.tour,
      };
    case "station":
      return {
        ...state,
        station: event.station,
        nextStation: event.next,
        stationProgress: event.progress,
      };
    case "listen":
      if (state.presence === "speaking" || state.presence === "thinking") return state;
      return {
        ...state,
        presence: "listening",
        greeting: false,
        overlay: "none",
        expression: "Neutral",
      };
    case "idle":
      return {
        ...state,
        presence: "idle",
        speakingLineId: null,
        expression: "Neutral",
        caption: state.presence === "speaking" ? state.caption : state.caption,
      };
    case "think":
      return {
        ...state,
        presence: "thinking",
        greeting: false,
        overlay: "none",
        speakingLineId: null,
        expression: "Serious",
      };
    case "speak": {
      const gesture = event.gesture ?? state.gesture;
      const expression =
        event.expression ??
        (gesture ? MOVE_EXPRESSION[gesture] : undefined) ??
        "Smile";
      return {
        ...state,
        presence: "speaking",
        greeting: false,
        overlay: "none",
        speakingLineId: event.lineId,
        caption: event.caption,
        gesture,
        expression,
      };
    }
    case "speak-end":
      return {
        ...state,
        presence: "idle",
        speakingLineId: null,
        gesture: null,
        expression: "Neutral",
      };
    case "set-chips":
      return { ...state, chips: event.chips };
    case "set-expression":
      return { ...state, expression: event.expression };
    case "play-move":
      return {
        ...state,
        gesture: event.move,
        expression:
          event.expression ?? MOVE_EXPRESSION[event.move] ?? state.expression,
      };
    case "greet":
      if (!canWinkOrGreet(state)) return state;
      return {
        ...state,
        greeting: true,
        overlay: "wink",
        gesture: "Wave",
        expression: "Smile",
      };
    case "blink":
      if (!canBlink(state)) return state;
      return { ...state, overlay: "blink" };
    case "wink":
      if (!canWinkOrGreet(state)) return state;
      return { ...state, overlay: "wink", expression: "Wink" };
    case "overlay-end":
      return {
        ...state,
        overlay: "none",
        expression: state.expression === "Wink" ? "Neutral" : state.expression,
      };
    case "greeting-end":
      return {
        ...state,
        greeting: false,
        overlay: "none",
        // Keep a speak/tour gesture (Wave/Point/Talk) — clearing it mid-line
        // left the humanoid frozen in Idle while audio continued.
        gesture: state.presence === "speaking" ? state.gesture : null,
        expression: state.presence === "speaking" ? state.expression || "Smile" : "Neutral",
      };
    case "gesture-end":
      // Hold the pointing pose through each slide while presenting.
      if (
        state.workMode === "present" &&
        state.presence === "speaking" &&
        state.gesture === "Point"
      ) {
        return state;
      }
      return {
        ...state,
        gesture: null,
        expression: state.presence === "speaking" ? state.expression : "Neutral",
      };
    case "tour-start":
      return { ...state, tour: "playing", tourBeat: 0, audio: "on", paused: false };
    case "tour-pause":
      return { ...state, tour: state.tour === "playing" ? "paused" : state.tour };
    case "tour-resume":
      return { ...state, tour: state.tour === "paused" ? "playing" : state.tour, paused: false };
    case "tour-beat":
      return { ...state, tourBeat: event.index };
    case "tour-end":
      return { ...state, tour: "off", tourBeat: 0 };
    case "interrupt":
      return {
        ...state,
        presence: "idle",
        speakingLineId: null,
        gesture: null,
        greeting: false,
        overlay: "none",
        tour: state.tour === "playing" ? "paused" : state.tour,
      };
    case "work-gallery":
      return {
        ...state,
        workMode: "gallery",
        selectedProjectId: null,
      };
    case "work-present":
      return {
        ...state,
        workMode: "present",
        selectedProjectId: event.projectId,
      };
    default:
      return state;
  }
}

export function activeBodyClip(state: StageState): BodyClipName {
  if (state.gesture) return state.gesture;
  if (state.greeting) return "Wave";
  if (state.presence === "listening") return "Listen";
  if (state.presence === "thinking") return "Think";
  if (state.presence === "speaking") return "Talk";
  return "Idle";
}

export function activeExpression(state: StageState): FaceExpressionName {
  if (state.overlay === "wink") return "Wink";
  if (state.expression) return state.expression;
  const clip = activeBodyClip(state);
  return MOVE_EXPRESSION[clip] ?? "Neutral";
}

export const STAGE_TIMING = {
  blinkMs: 140,
  winkMs: 230,
  greetingMs: 1400,
  blinkGapMinMs: 2400,
  blinkGapSpanMs: 2600,
  winkGapMinMs: 7600,
  winkGapSpanMs: 5200,
  thinkMinMs: 350,
  gestureMs: 1600,
} as const;
