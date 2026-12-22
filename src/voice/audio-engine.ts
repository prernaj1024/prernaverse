"use client";

type PlayHandle = {
  stop: (fadeMs?: number) => void;
  /** Tear down this clip only; never touches a newer clip that replaced it. */
  release: () => void;
  getTime: () => number;
  duration: number;
};

/** Thrown when a newer play request (or a stop) replaced this clip while it was loading. */
export class VoiceSupersededError extends Error {
  constructor() {
    super("Voice superseded");
    this.name = "VoiceSupersededError";
  }
}

let sharedContext: AudioContext | null = null;
let unlocked = false;
let activeEl: HTMLAudioElement | null = null;
/** Clip that is still loading; only the latest request may start playing. */
let pendingEl: HTMLAudioElement | null = null;
let playToken = 0;
let fadeTimer: number | null = null;
let fadingEl: HTMLAudioElement | null = null;

function cancelPending() {
  playToken += 1;
  const el = pendingEl;
  pendingEl = null;
  if (el) detachElement(el);
}

function getContext() {
  if (typeof window === "undefined") return null;
  if (!sharedContext) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedContext = new Ctx();
  }
  return sharedContext;
}

export function isAudioUnlocked() {
  return unlocked;
}

export async function unlockAudio() {
  if (typeof window === "undefined") return false;

  const ctx = getContext();
  if (ctx) {
    if (ctx.state === "suspended") await ctx.resume();
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  }

  // HTMLAudio unlock — required on some browsers where Web Audio alone stays silent.
  try {
    const el = new Audio();
    el.src =
      "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=";
    el.volume = 0.01;
    await el.play();
    el.pause();
  } catch {
    /* gesture may still unlock later on first playVoice */
  }

  const nav = navigator as Navigator & { audioSession?: { type: string } };
  if (nav.audioSession) nav.audioSession.type = "playback";

  unlocked = true;
  return true;
}

/** Cut any clip that is mid fade-out; cancelling only its timer would leave it playing. */
function clearFade() {
  if (fadeTimer !== null) {
    window.clearTimeout(fadeTimer);
    fadeTimer = null;
  }
  const el = fadingEl;
  fadingEl = null;
  if (el) detachElement(el);
}

function detachElement(el: HTMLAudioElement) {
  el.onended = null;
  el.pause();
  el.removeAttribute("src");
  el.load();
}

/** Tear down the active clip immediately so the browser cannot replay it later. */
export function releaseVoice() {
  cancelPending();
  const el = activeEl;
  activeEl = null;
  clearFade();
  if (el) detachElement(el);
}

export function stopVoice(fadeMs = 80) {
  cancelPending();
  const el = activeEl;
  activeEl = null;
  if (!el) return;
  clearFade();

  if (fadeMs <= 0) {
    detachElement(el);
    return;
  }

  const startVol = el.volume;
  const started = performance.now();
  fadingEl = el;
  const tick = () => {
    const t = Math.min(1, (performance.now() - started) / fadeMs);
    el.volume = Math.max(0, startVol * (1 - t));
    if (t < 1 && activeEl !== el) {
      fadeTimer = window.setTimeout(tick, 16);
      return;
    }
    fadeTimer = null;
    if (fadingEl === el) fadingEl = null;
    detachElement(el);
  };
  fadeTimer = window.setTimeout(tick, 16);
}

/** Mute / unmute the clip currently playing (Audio on/off chip). */
export function setVoiceMuted(muted: boolean) {
  if (!activeEl) return;
  activeEl.volume = muted ? 0 : 1;
}

/** Pause the active clip without tearing it down (Pause chip). */
export function pauseVoice() {
  activeEl?.pause();
}

/** Resume after pauseVoice — no-op if nothing is active. */
export async function resumeVoice() {
  const el = activeEl;
  if (!el || !el.paused) return;
  const ctx = getContext();
  if (ctx?.state === "suspended") await ctx.resume();
  try {
    await el.play();
  } catch {
    /* autoplay may block until a fresh gesture */
  }
}

async function playAudioElement(el: HTMLAudioElement, muted: boolean, label: string): Promise<PlayHandle> {
  stopVoice(40);
  clearFade();
  const token = playToken;
  pendingEl = el;
  const superseded = () => {
    if (token === playToken) return false;
    detachElement(el);
    return true;
  };

  const ctx = getContext();
  if (ctx?.state === "suspended") await ctx.resume();
  if (superseded()) throw new VoiceSupersededError();

  el.preload = "auto";
  el.volume = muted ? 0 : 1;

  await new Promise<void>((resolve, reject) => {
    const onReady = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error(`Voice missing: ${label}`));
    };
    const cleanup = () => {
      el.removeEventListener("loadedmetadata", onReady);
      el.removeEventListener("canplaythrough", onReady);
      el.removeEventListener("error", onError);
    };
    if (el.readyState >= 1 && Number.isFinite(el.duration) && el.duration > 0) {
      resolve();
      return;
    }
    el.addEventListener("loadedmetadata", onReady);
    el.addEventListener("canplaythrough", onReady);
    el.addEventListener("error", onError);
    el.load();
  }).catch((error: unknown) => {
    if (superseded()) throw new VoiceSupersededError();
    throw error;
  });
  if (superseded()) throw new VoiceSupersededError();

  try {
    await el.play();
  } catch (error) {
    if (superseded()) throw new VoiceSupersededError();
    // Retry once after resume — common after tab backgrounding.
    if (ctx?.state === "suspended") await ctx.resume();
    await el.play().catch(() => {
      throw error instanceof Error ? error : new Error(String(error));
    });
  }
  if (superseded()) throw new VoiceSupersededError();

  if (pendingEl === el) pendingEl = null;
  activeEl = el;
  const duration = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 4;

  // Natural end: drop the element so returning to the tab cannot restart it.
  el.onended = () => {
    if (activeEl === el) {
      activeEl = null;
    }
    detachElement(el);
  };

  return {
    duration,
    stop: stopVoice,
    release() {
      if (activeEl === el) {
        activeEl = null;
        clearFade();
      }
      detachElement(el);
    },
    getTime() {
      if (activeEl !== el) return duration;
      if (el.ended) return duration;
      return el.currentTime;
    },
  };
}

export async function playVoice(url: string, muted: boolean): Promise<PlayHandle> {
  const el = new Audio();
  el.crossOrigin = "anonymous";
  el.src = url;
  return playAudioElement(el, muted, url);
}

/** Play a Blob/File (live TTS) via object URL. */
export async function playVoiceBlob(blob: Blob, muted: boolean): Promise<PlayHandle & { revoke: () => void }> {
  const objectUrl = URL.createObjectURL(blob);
  const el = new Audio();
  el.src = objectUrl;
  try {
    const handle = await playAudioElement(el, muted, "live-tts");
    return {
      ...handle,
      stop(fadeMs?: number) {
        handle.stop(fadeMs);
        URL.revokeObjectURL(objectUrl);
      },
      revoke() {
        URL.revokeObjectURL(objectUrl);
      },
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

/**
 * Tab hide: stop speech.
 * Tab show: also kill leftovers — browsers often auto-resume paused media and
 * that replayed the last finished line.
 */
export function handleAudioVisibility() {
  const ctx = getContext();
  if (document.hidden) {
    releaseVoice();
    if (ctx) void ctx.suspend();
    return;
  }
  // Visible again — never continue a previous clip.
  releaseVoice();
}

/** @deprecated Use handleAudioVisibility */
export function stopAudioIfHidden() {
  if (document.hidden) handleAudioVisibility();
}

/** @deprecated Use handleAudioVisibility */
export function suspendAudioIfHidden() {
  handleAudioVisibility();
}
