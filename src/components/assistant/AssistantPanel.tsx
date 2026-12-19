"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { assistantCopy } from "@/content/site";
import { useStageApi } from "@/components/stage/stage-context";
import { routeQuery } from "@/dialogue/router";
import { cn } from "@/lib/cn";
import { fetchLiveVoiceAvailability, requestLiveVoice } from "@/live/client";
import { performanceForIntent } from "@/stage/character/intent-performance";
import { useStageStore } from "@/stage/store";
import { scrollToStation } from "@/stage/useStationScroll";
import { unlockAudio } from "@/voice/audio-engine";
import {
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  type SpeechRecognitionLike,
} from "@/voice/speech-recognition";

type LiveGate = "checking" | "ready" | "unavailable" | "quota";

function subscribeMicSupport() {
  return () => {};
}

function getMicSupportSnapshot() {
  return isSpeechRecognitionSupported();
}

function getMicSupportServerSnapshot() {
  return false;
}

export function AssistantPanel() {
  const { playLines, playLive, stop } = useStageApi();
  const dispatch = useStageStore((state) => state.dispatch);
  const chips = useStageStore((state) => state.chips);
  const presence = useStageStore((state) => state.presence);
  const caption = useStageStore((state) => state.caption);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<string>(assistantCopy.idle);
  const [liveGate, setLiveGate] = useState<LiveGate>("checking");
  /** Sticky banner after live fails (quota / keys) so speaking caption does not hide it. */
  const [liveNotice, setLiveNotice] = useState<string | null>(null);
  // Server snapshot stays false so hydration matches; the client snapshot then reveals Mic.
  const micSupported = useSyncExternalStore(
    subscribeMicSupport,
    getMicSupportSnapshot,
    getMicSupportServerSnapshot,
  );
  const [listeningMic, setListeningMic] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const listeningRef = useRef(false);
  const interimRef = useRef("");

  useEffect(() => {
    let active = true;
    void fetchLiveVoiceAvailability()
      .then((result) => {
        if (!active) return;
        setLiveGate(result.available ? "ready" : "unavailable");
      })
      .catch(() => {
        if (!active) return;
        setLiveGate("unavailable");
      });
    return () => {
      active = false;
      listeningRef.current = false;
      recognitionRef.current?.abort();
    };
  }, []);

  async function speakRecorded(note: string) {
    const result = routeQuery(note);
    const performance = performanceForIntent(result.intent);

    setLiveNotice(null);
    if (result.intent === "projects") {
      dispatch({ type: "work-gallery" });
      dispatch({ type: "station", station: "work.intro", next: null, progress: 0 });
      const work = document.getElementById("work");
      if (work) work.scrollIntoView({ behavior: "smooth", block: "start" });
      else scrollToStation("work.intro");
    } else if (
      result.intent === "aakruti" ||
      result.intent === "aakruti-browse" ||
      result.intent === "aakruti-product" ||
      result.intent === "aakruti-cart" ||
      result.intent === "aakruti-stack"
    ) {
      dispatch({ type: "work-present", projectId: "aakruti" });
      document.getElementById("work")?.scrollIntoView({ behavior: "smooth", block: "start" });
      const station =
        result.intent === "aakruti-browse"
          ? "work.browse"
          : result.intent === "aakruti-product"
            ? "work.product"
            : result.intent === "aakruti-cart"
              ? "work.cart"
              : "work.home";
      dispatch({ type: "station", station, next: null, progress: 0 });
    }

    dispatch({ type: "set-chips", chips: result.chips });
    setStatus(result.captions[0] ?? assistantCopy.idle);
    await playLines(result.lineIds, {
      move: performance.move,
      expression:
        result.intent === "aakruti" ||
        result.intent.startsWith("aakruti-")
          ? "Confident"
          : performance.expression,
    });
  }

  async function speakLiveOrFallback(note: string) {
    if (liveGate === "unavailable" || liveGate === "quota") {
      const copy =
        liveGate === "quota" ? assistantCopy.liveQuota : assistantCopy.liveUnavailable;
      setStatus(copy);
      setLiveNotice(copy);
      await speakRecorded(note);
      return;
    }

    try {
      setLiveNotice(null);
      setStatus(assistantCopy.liveThinking);
      // playLive also dispatches think — avoid a double think flash.
      const live = await requestLiveVoice(note);
      setStatus(assistantCopy.liveFetching);
      setLiveGate("ready");
      dispatch({
        type: "set-chips",
        chips: ["Who are you?", "Show me projects", "What is Aakruti?"],
      });
      await playLive({
        text: live.text,
        audio: live.audio,
        move: "Talk",
        expression: "Smile",
      });
      setStatus(live.text);
    } catch (error) {
      const err = error as { code?: string; message?: string };
      let notice: string = assistantCopy.liveFailed;
      if (err.code === "quota") {
        setLiveGate("quota");
        notice = assistantCopy.liveQuota;
      } else if (err.code === "voice_plan") {
        notice = err.message || assistantCopy.liveVoicePlan;
      } else if (err.code === "disabled" || err.code === "missing_keys") {
        setLiveGate("unavailable");
        notice = assistantCopy.liveUnavailable;
      } else if (err.message) {
        notice = err.message;
      }
      setStatus(notice);
      setLiveNotice(notice);
      await speakRecorded(note);
    }
  }

  async function ask(raw: string) {
    const note = raw.trim();
    if (!note) {
      setStatus(assistantCopy.empty);
      dispatch({ type: "idle" });
      return;
    }

    if (/^back to projects$/i.test(note)) {
      stop();
      dispatch({ type: "work-gallery" });
      dispatch({ type: "station", station: "presence", next: null, progress: 0 });
      dispatch({
        type: "set-chips",
        chips: ["Show me Aakruti", "Who are you?", "What do you do?"],
      });
      scrollToStation("presence");
      setStatus(assistantCopy.idle);
      setDraft("");
      return;
    }

    stop();
    await unlockAudio();
    dispatch({ type: "unlock-audio" });

    const result = routeQuery(note);
    if (result.intent === "unknown") {
      await speakLiveOrFallback(note);
      return;
    }

    await speakRecorded(note);
  }

  function onChange(value: string) {
    setDraft(value);
    if (!value.trim()) {
      if (presence === "listening") dispatch({ type: "idle" });
      setStatus(assistantCopy.idle);
      return;
    }
    dispatch({ type: "listen" });
    setStatus(assistantCopy.listening);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft);
  }

  function stopMic(commit: boolean) {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    listeningRef.current = false;
    setListeningMic(false);
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        /* already stopped */
      }
    }
    const finalText = (interimRef.current || draft).trim();
    interimRef.current = "";
    if (commit && finalText) {
      setDraft(finalText);
      void ask(finalText);
    } else if (!commit) {
      dispatch({ type: "idle" });
      setStatus(assistantCopy.idle);
    } else {
      dispatch({ type: "idle" });
      setStatus(assistantCopy.micFailed);
    }
  }

  function startMic() {
    if (!micSupported || listeningRef.current) return;

    if (presence === "speaking" || presence === "thinking") {
      setStatus(assistantCopy.micBusy);
      return;
    }

    const recognition = createSpeechRecognition({ interim: true, continuous: true });
    if (!recognition) {
      setStatus(assistantCopy.micUnsupported);
      return;
    }

    interimRef.current = "";
    recognitionRef.current = recognition;
    listeningRef.current = true;
    setListeningMic(true);
    dispatch({ type: "listen" });
    setStatus(assistantCopy.micListening);
    void unlockAudio();

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      interimRef.current = transcript.trim();
      if (interimRef.current) {
        setDraft(interimRef.current);
        setStatus(assistantCopy.micListening);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      listeningRef.current = false;
      setListeningMic(false);
      recognitionRef.current = null;
      if (event.error === "not-allowed") setStatus(assistantCopy.micDenied);
      else setStatus(assistantCopy.micFailed);
      dispatch({ type: "idle" });
    };

    recognition.onend = () => {
      // Chrome often ends a continuous session early — keep going while toggled on.
      if (!listeningRef.current || recognitionRef.current !== recognition) return;
      try {
        recognition.start();
      } catch {
        stopMic(true);
      }
    };

    try {
      recognition.start();
    } catch {
      listeningRef.current = false;
      setListeningMic(false);
      recognitionRef.current = null;
      setStatus(assistantCopy.micFailed);
      dispatch({ type: "idle" });
    }
  }

  function onMicClick() {
    if (listeningRef.current) {
      stopMic(true);
      return;
    }
    startMic();
  }

  const liveHint =
    liveGate === "ready"
      ? assistantCopy.liveReady
      : liveGate === "quota"
        ? assistantCopy.liveQuota
        : liveGate === "unavailable"
          ? assistantCopy.liveUnavailable
          : assistantCopy.liveChecking;

  return (
    <form onSubmit={onSubmit} className="ui-panel w-full bg-paper p-4 md:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <p className="font-display text-[0.95rem] font-semibold tracking-[-0.02em] text-ink">
          Ask Prerna
        </p>
        <p role="status" className="min-w-0 flex-1 truncate text-right text-[0.8rem] text-muted">
          {listeningMic
            ? assistantCopy.micListening
            : presence === "thinking"
              ? status === assistantCopy.liveThinking || status === assistantCopy.liveFetching
                ? status
                : assistantCopy.thinking
              : presence === "listening"
                ? assistantCopy.listening
                : presence === "speaking"
                  ? liveNotice || caption || "Speaking"
                  : status}
        </p>
      </div>

      <p className="mb-3 text-[0.72rem] leading-snug text-muted">
        {liveNotice && (liveGate === "quota" || liveGate === "unavailable")
          ? liveNotice
          : liveHint}
      </p>

      <div className="mb-3.5 flex gap-2 overflow-x-auto pb-1" aria-label="Suggested questions">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className="ui-chip shrink-0 px-3.5 py-2 text-[0.8rem] font-medium"
            onClick={() => {
              setDraft(chip);
              void ask(chip);
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="flex items-end gap-2.5">
        <label htmlFor="assistant-note" className="sr-only">
          {assistantCopy.fieldLabel}
        </label>
        <input
          id="assistant-note"
          name="note"
          value={draft}
          maxLength={600}
          placeholder={assistantCopy.placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "ui-input h-12 min-w-0 flex-1 px-4 text-[0.95rem]",
            "placeholder:text-muted/70",
          )}
        />
        {micSupported ? (
          <button
            type="button"
            className={cn(
              "ui-chip h-12 shrink-0 touch-manipulation px-4 text-[0.85rem] font-medium select-none",
              listeningMic && "border-plum bg-plum/10 text-plum",
            )}
            aria-pressed={listeningMic}
            aria-label={listeningMic ? "Tap to send your question" : "Tap to talk"}
            title={listeningMic ? "Tap again to ask" : "Tap to talk"}
            onClick={onMicClick}
          >
            {listeningMic ? "Listening… tap again" : "Mic"}
          </button>
        ) : null}
        <button type="submit" className="ui-btn h-12 shrink-0 px-5 text-[0.85rem]">
          {assistantCopy.action}
        </button>
      </div>
    </form>
  );
}
