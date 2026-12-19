"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { DialogueLineId } from "@/content/dialogue";
import {
  useSpeechPlayer,
  type PlayLinesOptions,
  type PlayLiveOptions,
} from "@/stage/useSpeechPlayer";

type StageApi = {
  playLines: (
    lineIds: readonly DialogueLineId[],
    options?: PlayLinesOptions,
  ) => Promise<void>;
  playLive: (options: PlayLiveOptions) => Promise<void>;
  stop: () => void;
  track: ReturnType<typeof useSpeechPlayer>["track"];
  getTime: () => number;
};

const StageApiContext = createContext<StageApi | null>(null);

export function StageApiProvider({
  children,
  api,
}: {
  children: ReactNode;
  api: StageApi;
}) {
  return <StageApiContext.Provider value={api}>{children}</StageApiContext.Provider>;
}

export function useStageApi() {
  const api = useContext(StageApiContext);
  if (!api) throw new Error("useStageApi requires StageApiProvider");
  return api;
}

export function useOptionalStageApi() {
  return useContext(StageApiContext);
}
