import { connection, NextResponse } from "next/server";
import { getLiveVoiceConfig } from "@/live/config";
import { LIVE_SYSTEM_PROMPT, buildLiveKnowledge } from "@/live/knowledge";
import {
  DAY,
  MINUTE,
  clientIp,
  consumeRateLimit,
  envLimit,
  rateLimitedResponse,
} from "@/lib/rate-limit";
import { bodyTooLarge, isSameOrigin } from "@/lib/request-guard";

type LiveBody = {
  query?: string;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string; code?: number; status?: string };
};

function jsonError(status: number, code: string, message: string) {
  return NextResponse.json({ error: code, message }, { status });
}

function extractText(data: GeminiResponse) {
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  return parts
    .map((part) => part.text?.trim() ?? "")
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

async function generateReply(query: string, apiKey: string, model: string) {
  // Key goes in a header, not the URL, so it can't leak through logs or error text.
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const system = `${LIVE_SYSTEM_PROMPT}${buildLiveKnowledge()}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: query }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 90,
      },
    }),
  });

  const data = (await response.json()) as GeminiResponse;

  if (!response.ok) {
    const message = data.error?.message ?? `Gemini failed (${response.status})`;
    const quota =
      response.status === 429 ||
      /quota|rate.?limit|resource.?exhausted/i.test(message);
    throw Object.assign(new Error(message), {
      code: quota ? "quota" : "upstream",
      status: quota ? 429 : 502,
    });
  }

  const text = extractText(data);
  if (!text) throw Object.assign(new Error("Empty live reply"), { code: "upstream", status: 502 });
  return text.slice(0, 280);
}

async function synthesizeSpeech(
  text: string,
  apiKey: string,
  voiceId: string,
  modelId: string,
) {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.75,
          style: 0.2,
          use_speaker_boost: true,
        },
      }),
    },
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    let detail = body || `ElevenLabs failed (${response.status})`;
    try {
      const parsed = JSON.parse(body) as { detail?: { message?: string; code?: string } };
      if (parsed.detail?.message) detail = parsed.detail.message;
    } catch {
      /* keep raw body */
    }
    const libraryBlocked = /library voices|paid_plan_required|payment_required/i.test(detail);
    const quota =
      response.status === 401 ||
      response.status === 402 ||
      response.status === 429 ||
      /quota|credit|limit|payment/i.test(detail);
    throw Object.assign(
      new Error(
        libraryBlocked
          ? "This ElevenLabs voice needs a paid plan for API use. Pick a Default / My Voices premade voice ID on Free, or upgrade."
          : detail,
      ),
      {
        code: libraryBlocked ? "voice_plan" : quota ? "quota" : "upstream",
        status: libraryBlocked ? 402 : quota ? 429 : 502,
      },
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  return buffer.toString("base64");
}

export async function GET() {
  await connection();
  const config = getLiveVoiceConfig();
  if (!config.ok) {
    return NextResponse.json({
      available: false,
      reason: config.reason,
    });
  }
  return NextResponse.json({ available: true });
}

export async function POST(request: Request) {
  const config = getLiveVoiceConfig();
  if (!config.ok) {
    return jsonError(
      503,
      config.reason,
      config.reason === "disabled"
        ? "Live voice is turned off."
        : "Live voice keys are not configured. Recorded answers still work.",
    );
  }

  if (!isSameOrigin(request)) {
    return jsonError(403, "forbidden", "Request not allowed.");
  }
  if (bodyTooLarge(request, 4096)) {
    return jsonError(413, "bad_request", "Request is too large.");
  }

  let body: LiveBody;
  try {
    body = (await request.json()) as LiveBody;
  } catch {
    return jsonError(400, "bad_request", "Expected JSON body.");
  }

  const query = body.query?.trim() ?? "";
  if (!query || query.length > 600) {
    return jsonError(400, "bad_request", "Ask something between 1 and 600 characters.");
  }

  const ip = clientIp(request);
  const limit = consumeRateLimit([
    { bucket: "live:ip:minute", key: ip, limit: envLimit("LIVE_VOICE_PER_MINUTE", 5), windowMs: MINUTE },
    { bucket: "live:ip:day", key: ip, limit: envLimit("LIVE_VOICE_PER_IP_DAILY", 30), windowMs: DAY },
    { bucket: "live:global:day", key: "global", limit: envLimit("LIVE_VOICE_DAILY_LIMIT", 200), windowMs: DAY },
  ]);
  if (!limit.ok) {
    return rateLimitedResponse(
      limit.retryAfterSeconds,
      "Live voice is taking a short break. Recorded answers still work.",
    );
  }

  try {
    const text = await generateReply(query, config.geminiKey!, config.geminiModel);
    const audioBase64 = await synthesizeSpeech(
      text,
      config.elevenKey!,
      config.voiceId!,
      config.elevenModel,
    );

    return NextResponse.json({
      text,
      audioBase64,
      mimeType: "audio/mpeg",
    });
  } catch (error) {
    const err = error as Error & { code?: string; status?: number };
    console.error("[prerna.live-voice] failed", err.code ?? "upstream", err.message);
    // Provider error text stays in the server log; visitors only get safe, fixed messages.
    const message =
      err.code === "quota"
        ? "Live voice resting until free quota resets. Recorded answers still work."
        : err.code === "voice_plan"
          ? "The live voice is not available on the current plan. Recorded answers still work."
          : "Live voice missed that. Recorded answers still work.";
    return jsonError(err.status ?? 502, err.code ?? "upstream", message);
  }
}
