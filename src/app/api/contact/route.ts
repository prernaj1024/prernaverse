import { connection, NextResponse } from "next/server";
import { Resend } from "resend";
import {
  DAY,
  MINUTE,
  clientIp,
  consumeRateLimit,
  envLimit,
  rateLimitedResponse,
} from "@/lib/rate-limit";
import { bodyTooLarge, isSameOrigin, looksAutomated } from "@/lib/request-guard";

type ContactBody = {
  name?: string;
  email?: string;
  message?: string;
  /** Hidden field real visitors never see; bots tend to fill it in. */
  website?: string;
  /** Milliseconds between the form appearing and being submitted. */
  elapsedMs?: number;
};

function jsonError(status: number, code: string, message: string) {
  return NextResponse.json({ error: code, message }, { status });
}

export async function POST(request: Request) {
  await connection();

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO?.trim() || "prernaj004@gmail.com";
  const from =
    process.env.CONTACT_FROM?.trim() || "PRERNAVERSE <onboarding@resend.dev>";

  if (!apiKey) {
    return jsonError(503, "not_configured", "Contact email is not configured yet.");
  }

  if (!isSameOrigin(request)) {
    return jsonError(403, "forbidden", "Request not allowed.");
  }
  if (bodyTooLarge(request, 4096)) {
    return jsonError(413, "invalid_message", "Request is too large.");
  }

  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return jsonError(400, "invalid_json", "Expected JSON body.");
  }

  // Bots get a normal-looking success so they learn nothing, but no email is sent.
  if (looksAutomated({ honeypot: body.website, elapsedMs: body.elapsedMs })) {
    return NextResponse.json({ ok: true });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const message = body.message?.trim() ?? "";

  if (!name || name.length > 80) {
    return jsonError(400, "invalid_name", "Name is required (max 80 characters).");
  }
  if (!email || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonError(400, "invalid_email", "A valid email is required.");
  }
  if (!message || message.length > 600) {
    return jsonError(400, "invalid_message", "Message is required (max 600 characters).");
  }

  const ip = clientIp(request);
  const limit = consumeRateLimit([
    { bucket: "contact:ip:window", key: ip, limit: envLimit("CONTACT_PER_10_MINUTES", 3), windowMs: 10 * MINUTE },
    { bucket: "contact:ip:day", key: ip, limit: envLimit("CONTACT_PER_IP_DAILY", 10), windowMs: DAY },
    { bucket: "contact:global:day", key: "global", limit: envLimit("CONTACT_DAILY_LIMIT", 50), windowMs: DAY },
  ]);
  if (!limit.ok) {
    return rateLimitedResponse(
      limit.retryAfterSeconds,
      "Too many messages for now. Please try again later.",
    );
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: email,
    subject: `PRERNAVERSE contact from ${name}`,
    text: [`Name: ${name}`, `Email: ${email}`, "", message].join("\n"),
  });

  if (error) {
    console.error("[prerna.contact] resend failed", error);
    return jsonError(502, "upstream", "Could not send your message right now. Please try again later.");
  }

  return NextResponse.json({ ok: true });
}
