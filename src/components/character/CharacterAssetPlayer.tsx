"use client";

import { useEffect, useState } from "react";
import {
  parseAvatarManifest,
  frameUrl,
  AVATAR_MANIFEST_URL,
  AVATAR_IDLE_FALLBACK_SRC,
} from "@/character/assets";
import { knockoutBackground } from "@/character/knockout-background";
import { AVATAR_FPS } from "@/character/production";
import type { AvatarManifest, CharacterClip } from "@/character/types";

let manifestRequest: Promise<AvatarManifest | null> | null = null;

function loadAvatarManifest() {
  if (!manifestRequest) {
    manifestRequest = fetch(AVATAR_MANIFEST_URL)
      .then((response) => (response.ok ? response.json() : null))
      .then((value) => parseAvatarManifest(value))
      .catch(() => null);
  }
  return manifestRequest;
}

function useAvatarClip(clip: CharacterClip) {
  const [frames, setFrames] = useState<string[]>([]);
  const [loop, setLoop] = useState(false);
  const [fps, setFps] = useState(AVATAR_FPS);

  useEffect(() => {
    let cancelled = false;
    loadAvatarManifest().then((manifest) => {
      if (cancelled) return;
      const entry = manifest?.states[clip];
      const listed = entry?.frames ?? [];
      setFrames(listed.map((file) => frameUrl(clip, file)));
      setLoop(entry?.loop ?? false);
      setFps(manifest?.fps && manifest.fps > 0 ? manifest.fps : AVATAR_FPS);
    });
    return () => {
      cancelled = true;
    };
  }, [clip]);

  return { frames, loop, fps };
}

function useKnockedOutSrc(src: string) {
  const [cutout, setCutout] = useState<{ src: string; url: string } | null>(null);

  useEffect(() => {
    if (!src) return;

    let cancelled = false;
    knockoutBackground(src)
      .then((url) => {
        if (!cancelled) setCutout({ src, url });
      })
      .catch(() => {
        if (!cancelled) setCutout({ src, url: src });
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (cutout?.src === src) return cutout.url;
  return src;
}

export function CharacterAssetPlayer({
  clip,
  reducedMotion,
}: {
  clip: CharacterClip;
  reducedMotion: boolean;
}) {
  const { frames, loop, fps } = useAvatarClip(clip);
  const [playback, setPlayback] = useState({ clip, index: 0 });
  const [loadError, setLoadError] = useState<{ clip: CharacterClip; sequence: string } | null>(
    null,
  );

  if (playback.clip !== clip) {
    setPlayback({ clip, index: 0 });
  }

  const index = playback.clip === clip ? playback.index : 0;
  const sequence = frames.join("\n");
  const src = frames.length === 0 ? "" : frames[Math.min(index, frames.length - 1)];

  useEffect(() => {
    if (frames.length < 2 || reducedMotion) return;

    let frame = 0;
    let last = performance.now();
    let raf = 0;
    const interval = 1000 / fps;

    const tick = (now: number) => {
      if (!document.hidden && now - last >= interval) {
        last = now;
        if (loop) frame = (frame + 1) % frames.length;
        else if (frame < frames.length - 1) frame += 1;
        setPlayback({ clip, index: frame });
      }
      if (loop || frame < frames.length - 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [clip, frames, fps, loop, reducedMotion]);

  const useIdleFallback =
    Boolean(sequence) && loadError?.clip === clip && loadError.sequence === sequence;
  const displaySrc = useIdleFallback ? AVATAR_IDLE_FALLBACK_SRC : src || AVATAR_IDLE_FALLBACK_SRC;
  const cutoutSrc = useKnockedOutSrc(displaySrc);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- state stills and sequence frames swap src in place
    <img
      src={cutoutSrc}
      alt=""
      draggable={false}
      className="pointer-events-none h-full w-full object-contain object-bottom"
      onError={() => {
        if (displaySrc === AVATAR_IDLE_FALLBACK_SRC) return;
        if (sequence) setLoadError({ clip, sequence });
      }}
    />
  );
}
