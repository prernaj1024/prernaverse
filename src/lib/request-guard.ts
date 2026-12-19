/**
 * Browsers always send an Origin header on a cross-site or same-site POST.
 * Requiring it to match this site's host stops other websites from driving
 * the paid APIs from a visitor's browser, and rejects bare scripted calls.
 */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host.split(",")[0].trim();
  } catch {
    return false;
  }
}

/** Cheap pre-check so oversized bodies are refused before being parsed. */
export function bodyTooLarge(request: Request, maxBytes: number) {
  const length = Number.parseInt(request.headers.get("content-length") ?? "", 10);
  return Number.isFinite(length) && length > maxBytes;
}

export const MIN_FILL_MS = 2500;

/** Honeypot filled, or the form was submitted faster than a person can type. */
export function looksAutomated(input: { honeypot?: unknown; elapsedMs?: unknown }) {
  if (typeof input.honeypot === "string" && input.honeypot.trim() !== "") return true;
  const elapsed = typeof input.elapsedMs === "number" ? input.elapsedMs : Number.NaN;
  return !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS;
}
