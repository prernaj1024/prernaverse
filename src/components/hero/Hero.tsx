"use client";

import { AssistantPanel } from "@/components/assistant/AssistantPanel";
import { HeroCharacterSlot } from "@/components/stage/StageMount";
import { useStageStore } from "@/stage/store";

export function Hero() {
  const presence = useStageStore((state) => state.presence);
  const presenting = useStageStore((state) => state.workMode === "present");

  return (
    <section
      id="presence"
      data-station="presence"
      className="relative z-10 flex h-[100svh] min-h-[100svh] flex-col overflow-hidden"
    >
      <div className="relative flex min-h-0 flex-1 items-end justify-center px-4 pb-2 pt-20 md:px-8">
        <div className="pointer-events-none absolute left-4 top-20 hidden items-center gap-2 text-[0.75rem] font-medium text-muted md:flex">
          <span className="ui-pulse inline-block size-1.5 rounded-full bg-plum" />
          Guide · {presence}
        </div>
        <div className="relative mx-auto h-full w-full max-w-xl">
          <HeroCharacterSlot />
        </div>
      </div>

      {presenting ? null : (
        <div className="relative z-20 mx-auto w-full max-w-2xl bg-ivory px-4 pb-4 pt-2 md:max-w-xl md:px-6 md:pb-6">
          <p className="mb-2.5 text-center text-[0.85rem] text-muted">
            Ask her about the work. She presents it.
          </p>
          <AssistantPanel />
        </div>
      )}
    </section>
  );
}
