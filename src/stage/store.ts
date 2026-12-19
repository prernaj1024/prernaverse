"use client";

import { create } from "zustand";
import {
  activeBodyClip,
  initialStageState,
  reduceStage,
  type StageEvent,
  type StageState,
} from "@/stage/machine";

type StageStore = StageState & {
  dispatch: (event: StageEvent) => void;
  bodyClip: () => ReturnType<typeof activeBodyClip>;
};

export const useStageStore = create<StageStore>((set, get) => ({
  ...initialStageState,
  dispatch(event) {
    set((state) => reduceStage(state, event));
  },
  bodyClip() {
    return activeBodyClip(get());
  },
}));

export function getStageState() {
  return useStageStore.getState();
}
