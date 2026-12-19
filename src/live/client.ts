"use client";

export type LiveVoiceClientError = {
  error: "disabled" | "missing_keys" | "quota" | "bad_request" | "upstream" | string;
  message: string;
};

export type LiveVoiceSuccess = {
  text: string;
  audio: Blob;
};

export async function fetchLiveVoiceAvailability() {
  try {
    const response = await fetch("/api/live-voice", { method: "GET" });
    if (!response.ok) return { available: false as const, reason: "upstream" as const };
    const data = (await response.json()) as { available: boolean; reason?: string };
    if (!data.available) {
      return {
        available: false as const,
        reason: (data.reason as "disabled" | "missing_keys") ?? "missing_keys",
      };
    }
    return { available: true as const };
  } catch {
    return { available: false as const, reason: "upstream" as const };
  }
}

export async function requestLiveVoice(query: string): Promise<LiveVoiceSuccess> {
  const response = await fetch("/api/live-voice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  const data = (await response.json()) as LiveVoiceClientError & {
    text?: string;
    audioBase64?: string;
    mimeType?: string;
  };

  if (!response.ok) {
    throw Object.assign(new Error(data.message || "Live voice failed"), {
      code: data.error || "upstream",
    });
  }

  if (!data.text || !data.audioBase64) {
    throw Object.assign(new Error("Live voice returned an empty reply"), {
      code: "upstream",
    });
  }

  const binary = atob(data.audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  const audio = new Blob([bytes], { type: data.mimeType || "audio/mpeg" });

  return { text: data.text, audio };
}
