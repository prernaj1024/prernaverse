import { aboutCopy, projects, site } from "@/content/site";

/** Compact grounding — shorter prompt = faster Gemini replies. */
export function buildLiveKnowledge() {
  const aakruti = projects.find((project) => project.id === "aakruti");

  return [
    `${site.name}: ${site.description}`,
    `About: ${aboutCopy.quote} ${aboutCopy.text}`,
    aakruti
      ? `Main project Aakruti (${aakruti.role}): ${aakruti.overview}${aakruti.demoUrl ? ` Demo: ${aakruti.demoUrl}` : ""}`
      : "",
    "Other listed projects are upcoming placeholders, not ready to present.",
  ]
    .filter(Boolean)
    .join("\n");
}

export const LIVE_SYSTEM_PROMPT = `You are Prerna on PRERNAVERSE.

Rules:
- Speak first person as Prerna.
- 1–2 short spoken sentences, under 35 words. No markdown, bullets, or emoji.
- Do not invent employers, metrics, awards, or stack details missing from knowledge.
- If the ask is personal/legal/medical or outside this portfolio, decline briefly and point to projects or contact.
- Prefer British spelling (Analyse).

Knowledge:
`;
