import type {
  AssistantSignal,
  CharacterClip,
  CharacterControllerState,
  CharacterEvent,
  CharacterPresence,
} from "@/character/types";

export const CHARACTER_TIMING = {
  blinkMs: 140,
  winkMs: 230,
  greetingMs: 1400,
  blinkGapMinMs: 2400,
  blinkGapSpanMs: 2600,
  winkGapMinMs: 7600,
  winkGapSpanMs: 5200,
} as const;

export const initialCharacterState: CharacterControllerState = {
  presence: "idle",
  greeting: false,
  overlay: "none",
  pointerInside: false,
};

function presenceFromSignal(signal: AssistantSignal): CharacterPresence {
  if (signal === "idle") return "idle";
  return signal;
}

export function reduceCharacter(
  state: CharacterControllerState,
  event: CharacterEvent,
): CharacterControllerState {
  switch (event.type) {
    case "pointer":
      return { ...state, pointerInside: event.inside };
    case "greet":
      return { ...state, greeting: true, overlay: "wink" };
    case "blink":
      if (state.greeting || state.overlay !== "none") return state;
      return { ...state, overlay: "blink" };
    case "wink":
      if (state.greeting || state.overlay === "wink") return state;
      return { ...state, overlay: "wink" };
    case "overlay-end":
      return { ...state, overlay: "none" };
    case "greeting-end":
      return { ...state, greeting: false, overlay: "none" };
    case "assistant":
      return {
        ...state,
        presence: presenceFromSignal(event.signal),
        greeting: false,
        overlay: "none",
      };
    default:
      return state;
  }
}

export function activeClip(state: CharacterControllerState): CharacterClip {
  if (state.greeting) return "greeting";
  if (state.overlay === "wink") return "wink";
  if (state.overlay === "blink") return "blink";
  return state.presence;
}

export function assistantSignalEvent(signal: AssistantSignal): CharacterEvent {
  return { type: "assistant", signal };
}
