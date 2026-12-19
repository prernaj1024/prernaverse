export type LiveVoiceStatus =
  | { ok: true }
  | { ok: false; reason: "disabled" | "missing_keys" };

export function getLiveVoiceConfig(): LiveVoiceStatus & {
  geminiKey: string | null;
  elevenKey: string | null;
  voiceId: string | null;
  geminiModel: string;
  elevenModel: string;
} {
  const enabled = (process.env.LIVE_VOICE_ENABLED ?? "true").toLowerCase() !== "false";
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || null;
  const elevenKey = process.env.ELEVENLABS_API_KEY?.trim() || null;
  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim() || null;
  // Free-tier default: flash-lite is ~1s; gemini-3.8-flash was ~55s on free.
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const elevenModel = process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_flash_v2_5";

  if (!enabled) {
    return {
      ok: false,
      reason: "disabled",
      geminiKey,
      elevenKey,
      voiceId,
      geminiModel,
      elevenModel,
    };
  }

  if (!geminiKey || !elevenKey || !voiceId) {
    return {
      ok: false,
      reason: "missing_keys",
      geminiKey,
      elevenKey,
      voiceId,
      geminiModel,
      elevenModel,
    };
  }

  return {
    ok: true,
    geminiKey,
    elevenKey,
    voiceId,
    geminiModel,
    elevenModel,
  };
}
